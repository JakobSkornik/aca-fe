"""Export the backend's feature names, units and explanations for the interface.

    python scripts/export-feature-meta.py --backend ../automatic-chess-annotator

Reads FEATURES in the backend's app/config/features.py as source text (nothing is imported
or run) and writes src/helpers/featureMeta.generated.ts.
"""
import argparse
import ast
import json
from pathlib import Path

FIELDS = ('name', 'label', 'group', 'unit', 'source', 'description', 'chart')

parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
parser.add_argument('--backend', type=Path, default=Path('../automatic-chess-annotator'))
args = parser.parse_args()

tree = ast.parse((args.backend / 'app/config/features.py').read_text(encoding='utf-8-sig'))
features = next(node.value for node in tree.body
                if isinstance(node, ast.AnnAssign) and isinstance(node.target, ast.Name) and node.target.id == 'FEATURES')
specs = []
for call in features.elts:
    if not (isinstance(call, ast.Call) and getattr(call.func, 'id', None) == 'FeatureSpec'):
        raise SystemExit('FEATURES must be a tuple of FeatureSpec(...) calls')
    spec = dict(zip(FIELDS, (ast.literal_eval(arg) for arg in call.args)))
    spec.update({keyword.arg: ast.literal_eval(keyword.value) for keyword in call.keywords})
    specs.append(spec)

lines = [
    '// AUTO-GENERATED from the backend feature catalogue (scripts/export-feature-meta.py).',
    '// Do not edit by hand — change app/config/features.py in the backend and re-run the script.',
    '',
    "export type FeatureUnit = 'cp' | 'squares' | 'pawns' | 'count' | 'flag'",
    '',
    'export interface FeatureMetaEntry {',
    '  label: string',
    '  description: string',
    '  unit: FeatureUnit',
    '  group: string',
    "  source: 'stockfish' | 'custom'",
    '}',
    '',
    'export const FEATURE_META: Record<string, FeatureMetaEntry> = {',
]
for spec in specs:
    entry = {key: spec[key] for key in ('label', 'description', 'unit', 'group', 'source')}
    lines.append(f'  {json.dumps(spec["name"])}: {json.dumps(entry)},')
lines.append('}')

output = Path(__file__).resolve().parents[1] / 'src/helpers/featureMeta.generated.ts'
output.write_text('\n'.join(lines) + '\n', encoding='utf-8', newline='\n')
print(output)
