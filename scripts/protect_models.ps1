<#
.SYNOPSIS
    MHASMIC Atelier — 3D Asset Vault Packager (MHM2 / ChaCha20 + SHA-256)
.DESCRIPTION
    Encrypts source GLB sculptures placed in `vault_source/` into protected
    `assets/vault/*.mhm` binary payloads using RFC 8439 ChaCha20 and SHA-256 integrity tags.
    Run this script whenever adding a new `.glb` file to `vault_source/`.
#>

param(
    [string]$SourceDir = (Join-Path (Split-Path -Parent $PSScriptRoot) "vault_source"),
    [string]$OutDir    = (Join-Path (Split-Path -Parent $PSScriptRoot) "assets\vault"),
    [switch]$SelfTest
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

Add-Type -TypeDefinition @"
using System;

public static class MhasmicChaCha20 {
    private static uint ReadUInt32LE(byte[] b, int o) {
        return (uint)b[o] | ((uint)b[o + 1] << 8) | ((uint)b[o + 2] << 16) | ((uint)b[o + 3] << 24);
    }

    private static void WriteUInt32LE(byte[] b, int o, uint v) {
        b[o]     = (byte)(v & 0xFF);
        b[o + 1] = (byte)((v >> 8) & 0xFF);
        b[o + 2] = (byte)((v >> 16) & 0xFF);
        b[o + 3] = (byte)((v >> 24) & 0xFF);
    }

    private static uint Rotl(uint v, int n) {
        return (v << n) | (v >> (32 - n));
    }

    private static void Qr(uint[] x, int a, int b, int c, int d) {
        unchecked {
            x[a] += x[b]; x[d] ^= x[a]; x[d] = Rotl(x[d], 16);
            x[c] += x[d]; x[b] ^= x[c]; x[b] = Rotl(x[b], 12);
            x[a] += x[b]; x[d] ^= x[a]; x[d] = Rotl(x[d], 8);
            x[c] += x[d]; x[b] ^= x[c]; x[b] = Rotl(x[b], 7);
        }
    }

    public static byte[] Transform(byte[] key, byte[] nonce, uint initialCounter, byte[] input) {
        if (key == null || key.Length != 32) throw new ArgumentException("ChaCha20 requires a 32-byte key.");
        if (nonce == null || nonce.Length != 12) throw new ArgumentException("ChaCha20 requires a 12-byte nonce.");

        int len = input.Length;
        byte[] output = new byte[len];
        uint[] state = new uint[16];
        state[0] = 0x61707865u;
        state[1] = 0x3320646Eu;
        state[2] = 0x79622D32u;
        state[3] = 0x6B206574u;
        for (int i = 0; i < 8; i++) state[4 + i] = ReadUInt32LE(key, i * 4);
        state[13] = ReadUInt32LE(nonce, 0);
        state[14] = ReadUInt32LE(nonce, 4);
        state[15] = ReadUInt32LE(nonce, 8);

        uint[] work = new uint[16];
        byte[] keystream = new byte[64];
        uint counter = initialCounter;
        int pos = 0;

        unchecked {
            while (pos < len) {
                state[12] = counter;
                Array.Copy(state, work, 16);
                for (int r = 0; r < 10; r++) {
                    Qr(work, 0, 4, 8, 12);
                    Qr(work, 1, 5, 9, 13);
                    Qr(work, 2, 6, 10, 14);
                    Qr(work, 3, 7, 11, 15);
                    Qr(work, 0, 5, 10, 15);
                    Qr(work, 1, 6, 11, 12);
                    Qr(work, 2, 7, 8, 13);
                    Qr(work, 3, 4, 9, 14);
                }
                for (int i = 0; i < 16; i++) {
                    WriteUInt32LE(keystream, i * 4, work[i] + state[i]);
                }
                int blockLen = Math.Min(64, len - pos);
                for (int j = 0; j < blockLen; j++) {
                    output[pos + j] = (byte)(input[pos + j] ^ keystream[j]);
                }
                pos += blockLen;
                counter++;
            }
        }
        return output;
    }
}
"@

function Set-UInt32LE {
    param([byte[]]$Bytes, [int]$Offset, [uint64]$Val)
    $Bytes[$Offset]     = [byte]($Val -band 0xFF)
    $Bytes[$Offset + 1] = [byte](($Val -shr 8) -band 0xFF)
    $Bytes[$Offset + 2] = [byte](($Val -shr 16) -band 0xFF)
    $Bytes[$Offset + 3] = [byte](($Val -shr 24) -band 0xFF)
}

function Get-VaultKeyBytes {
    # Reconstruct 32-byte key from non-contiguous mixed seed shards via SHA-256
    $sA = [byte[]]@(0x9E,0x3A,0xF1,0x14,0xC7,0x62,0x8B,0x05,0xD4,0x79,0x2E,0xA8,0x51,0xE3,0x1F,0x6C)
    $sB = [byte[]]@(0x47,0xB9,0x0A,0xD2,0x85,0x3E,0xF6,0x71,0x18,0xCA,0x53,0x94,0xE0,0x2D,0x67,0xAF)
    $sC = [byte[]]@(0xB1,0x0E,0x64,0x98,0x23,0xDC,0x4B,0x87,0xF5,0x19,0x72,0xA3,0x5E,0xC0,0x38,0xD6)
    $raw = New-Object byte[] 48
    for ($i = 0; $i -lt 16; $i++) {
        $raw[$i]      = $sA[$i] -bxor 0x5A
        $raw[16 + $i] = ($sB[$i] + 0x1D) -band 0xFF
        $raw[32 + $i] = $sC[$i] -bxor $sA[15 - $i]
    }

    $sha = [Security.Cryptography.SHA256]::Create()
    try {
        return $sha.ComputeHash($raw)
    } finally {
        $sha.Dispose()
    }
}

if ($SelfTest) {
    # RFC 8439 Section 2.4.2 test vector
    $vecKey = [byte[]]@(0..31)
    $vecNonce = [byte[]]@(0x00,0x00,0x00,0x00,0x00,0x00,0x00,0x4a,0x00,0x00,0x00,0x00)
    $zeros = New-Object byte[] 64
    $block = [MhasmicChaCha20]::Transform($vecKey, $vecNonce, 1, $zeros)
    $hex = ($block[0..15] | ForEach-Object { $_.ToString("x2") }) -join ""
    $expected = "224f51f3401bd9e12fde276fb8631ded"
    if ($hex -ne $expected) {
        throw "RFC 8439 ChaCha20 self-test failed! Got $hex, expected $expected"
    }
    Write-Output "[OK] RFC 8439 ChaCha20 self-test passed."
    exit 0
}

if (-not (Test-Path $OutDir)) {
    New-Item -ItemType Directory -Path $OutDir -Force | Out-Null
}

$vaultKey = Get-VaultKeyBytes
$rng = [Security.Cryptography.RandomNumberGenerator]::Create()
$sha256 = [Security.Cryptography.SHA256]::Create()

$slugMap = @{
    "lumina_sahara_cellular_wave_full_lamp.glb" = "lumina_sahara.mhm"
}

$glbFiles = Get-ChildItem -Path $SourceDir -Filter "*.glb"
if (-not $glbFiles) {
    Write-Warning "No .glb files found in $SourceDir"
    exit 0
}

try {
    foreach ($file in $glbFiles) {
        $plain = [IO.File]::ReadAllBytes($file.FullName)
        if ($plain.Length -lt 12 -or [Text.Encoding]::ASCII.GetString($plain, 0, 4) -ne "glTF") {
            throw "Invalid GLB file: $($file.FullName)"
        }

        $nonce = New-Object byte[] 12
        $rng.GetBytes($nonce)
        $digest = $sha256.ComputeHash($plain)
        $cipher = [MhasmicChaCha20]::Transform($vaultKey, $nonce, 1, $plain)

        # MHM2 Format: Magic[4]='MHM2' | Ver[1]=2 | Flags[1]=1 | Nonce[12] | OrigSize[4 LE] | SHA256[32] | Ciphertext[...]
        $headerSize = 54
        $outBytes = New-Object byte[] ($headerSize + $cipher.Length)
        $outBytes[0] = 0x4D # M
        $outBytes[1] = 0x48 # H
        $outBytes[2] = 0x4D # M
        $outBytes[3] = 0x32 # 2
        $outBytes[4] = 2
        $outBytes[5] = 1
        [Array]::Copy($nonce, 0, $outBytes, 6, 12)
        Set-UInt32LE $outBytes 18 ([uint64]$plain.Length)
        [Array]::Copy($digest, 0, $outBytes, 22, 32)
        [Array]::Copy($cipher, 0, $outBytes, $headerSize, $cipher.Length)

        $outName = if ($slugMap.ContainsKey($file.Name)) { $slugMap[$file.Name] } else { [IO.Path]::ChangeExtension($file.Name, ".mhm") }
        $outPath = Join-Path $OutDir $outName
        [IO.File]::WriteAllBytes($outPath, $outBytes)

        # Round-trip verification
        $verifyCipher = New-Object byte[] ($outBytes.Length - $headerSize)
        [Array]::Copy($outBytes, $headerSize, $verifyCipher, 0, $verifyCipher.Length)
        $verifyPlain = [MhasmicChaCha20]::Transform($vaultKey, $nonce, 1, $verifyCipher)
        $verifyDigest = $sha256.ComputeHash($verifyPlain)
        if ([Convert]::ToBase64String($verifyDigest) -ne [Convert]::ToBase64String($digest)) {
            throw "Round-trip verification failed for $outName"
        }

        Write-Output "[OK] Protected $($file.Name) -> $outName ($($outBytes.Length) bytes, SHA-256 verified)"
    }
} finally {
    $rng.Dispose()
    $sha256.Dispose()
}
