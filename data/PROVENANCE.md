# Data provenance

## Related original workbook

The separately published [`table1.xlsx`](table1.xlsx) is the original supplied workbook, retained unchanged. It is not a normalized per-run completion/evaluation trace. Its `A1` note indicates some classes include originally non-clean examples, and some original formulas normalize by n rather than the clean-correct count. The slide-summary CSV percentages are intentionally not overwritten by these different workbook ratios. See [`TABLE1.md`](TABLE1.md) for the illustrated field distinction, inventory and SHA-256.

Verified source-workbook SHA-256: `0fcd637568e1abc868addcfa69c92b647284ed6381c9868fdf9a35d2d395fcf3`.

## Slide-summary CSVs

The tables are transcribed from **针对不同模型量化的KV Tensor注入实验.pptx**, supplied by the author. They summarize the study; they are not raw logs and do not include model weights, prompts, completions, evaluator outputs, or injection code.

- `benchmark-outcomes.csv`: slides 6–8. The eight evaluation sets contain 4,205 samples per configuration. Each configuration has its own clean-correct denominator. `ALL` repeats the total number of evaluated samples, not a sum across paths.
- `cell-outcomes.csv`: slides 13 and 15–22, extracted from the presentation with `python-pptx`. Cells cover layers 0, 14, 27 × K, V for `Overall` and eight benchmark subsets. The source does not provide per-cell denominators; raw trials must not be reconstructed from rounded percentages.
- `token-consumption.csv`: slide 23. This table's `n_clean` totals differ from slide 6 (2,177, 2,140, 2,100 and 2,104 versus 2,478, 2,481, 2,454 and 2,448). AWQ's SDC token value is missing (`—` in the slide). Preserve that missing value; do not impute it. The source does not explain the difference, so these observations are treated as a separate reported analysis subset.
- `figures/`: SVG charts redrawn from the same values, not recomputed experimental results.

## Outcome definitions

For a benchmark/configuration pair, only originally clean-correct samples are classified after a single fault injection.

- **fault_ok:** the output remains correct.
- **crashed:** an observable failure, including empty output, NaN/Inf, timeout, compilation failure, or interrupted inference.
- **SDC:** no crash, but the previously correct output becomes incorrect after injection.

All outcome percentages use the clean-correct count for that benchmark and configuration as denominator. Rounded displayed values may not sum exactly to 100%. These are conditional outcomes, not population-normalized failure probabilities for all 4,205 samples.

## Scope

One Qwen2.5-7B-Instruct base model, vLLM 0.8.4 V0 engine, TP=1, eager execution, greedy decoding, temperature 0, max model length 2048, one BF16 element × one bit per run; bit 14 or 13, selected after the GEMM output has returned to BF16. Six layer/region injection units rotate across samples. Seed 2026 with `random.Random(2026 + index × 1009)`. No NVBitFI.

The deck does not report hardware model, CUDA/PyTorch versions, quantization calibration parameters, repeated seeds, confidence intervals, or statistical tests. This release does not infer missing metadata.
