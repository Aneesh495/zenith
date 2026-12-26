<?php

declare(strict_types=1);

namespace Zenith\Tests\Integration;

use PHPUnit\Framework\TestCase;

final class AssembleOutputTest extends TestCase
{
    public function testAssembleReportsFailureWhenOutputCannotBeWritten(): void
    {
        $root = dirname(__DIR__, 2);
        $input = $root . '/examples/fibonacci.wat';
        $missing = sys_get_temp_dir() . '/zenith-missing-' . bin2hex(random_bytes(4)) . '/out.wasm';
        $cmd = escapeshellarg(PHP_BINARY) . ' ' . escapeshellarg($root . '/bin/zenith')
            . ' assemble ' . escapeshellarg($input) . ' -o ' . escapeshellarg($missing);
        exec($cmd . ' 2>&1', $output, $code);
        $this->assertSame(1, $code);
        $this->assertStringContainsString('Failed to write output file', implode("\n", $output));
        $this->assertFileDoesNotExist($missing);
    }

    public function testAssembleWritesOutputFile(): void
    {
        $root = dirname(__DIR__, 2);
        $input = $root . '/examples/fibonacci.wat';
        $outputFile = sys_get_temp_dir() . '/zenith-ok-' . bin2hex(random_bytes(4)) . '.wasm';
        $cmd = escapeshellarg(PHP_BINARY) . ' ' . escapeshellarg($root . '/bin/zenith')
            . ' assemble ' . escapeshellarg($input) . ' -o ' . escapeshellarg($outputFile);
        exec($cmd . ' 2>&1', $output, $code);
        $this->assertSame(0, $code);
        $this->assertFileExists($outputFile);
        $this->assertGreaterThan(0, filesize($outputFile));
        @unlink($outputFile);
    }
}
