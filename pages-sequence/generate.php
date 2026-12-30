<?php
declare(strict_types=1);
require_once __DIR__ . '/../src/autoload.php';
use Zenith\Runtime\Store;
use Zenith\Runtime\Vm;
use Zenith\Text\WatCompiler;
use Zenith\Validator\Validator;

$source = file_get_contents(__DIR__ . '/../examples/fibonacci.wat');
if ($source === false) {
    throw new RuntimeException('Missing original example');
}
$module = WatCompiler::compile($source);
Validator::validate($module);
$instance = (new Store(new Vm()))->instantiate($module);
$a = 0;
$b = 1;
$rows = [];
for ($n = 0; $n <= 18; $n++) {
    $recursive = $instance->invoke('fib_recursive', [$n]);
    $iterative = $instance->invoke('fib_iterative', [$n]);
    if ($recursive !== $a || $iterative !== $a) {
        throw new RuntimeException("Native VM sequence mismatch at n=$n");
    }
    $rows[] = ['n' => $n, 'recursive' => $recursive, 'iterative' => $iterative];
    [$a, $b] = [$b, $a + $b];
}
if (!is_dir('build-sequence')) {
    mkdir('build-sequence');
}
file_put_contents('build-sequence/cases.json', json_encode([
    'sourcePath' => 'examples/fibonacci.wat',
    'sourceSha256' => hash('sha256', $source),
    'source' => $source,
    'rows' => $rows
], JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR) . "\n");
echo "Validated and executed 19 original fixed Fibonacci inputs in two native PHP VM functions.\n";
