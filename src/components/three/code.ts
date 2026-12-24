/**
 * The code on the avatar's monitor. These are excerpts from the
 * repositories shown further down the page, trimmed but not rewritten.
 */
export interface CodeWindow {
  file: string;
  project: string;
  lines: string[];
}

export const codeWindows: CodeWindow[] = [
  {
    file: 'jobRoutes.js',
    project: 'InternLink',
    lines: [
      'const router = express.Router();',
      '',
      "router.route('/')",
      '  .get(getAllJobs)',
      '  .post(protect, validateJob, createJob);',
      '',
      "router.get('/saved', protect, getSavedJobs);",
      "router.get('/recommended', protect,",
      '  getRecommendedJobs);',
      '',
      'export default router;',
    ],
  },
  {
    file: 'UiHelper.java',
    project: 'Cartsy',
    lines: [
      'public class UiHelper',
      '{',
      '  public static void styleButton(',
      '      JButton btn, Color bgColor) {',
      '    btn.setBackground(bgColor);',
      '    btn.setForeground(Color.WHITE);',
      '    btn.setFocusPainted(false);',
      '    btn.setFont(',
      '      new Font("Arial", Font.BOLD, 16));',
      '  }',
      '}',
    ],
  },
  {
    file: 'main.dart',
    project: 'FoodLink',
    lines: [
      "import 'package:flutter/material.dart';",
      "import 'app.dart';",
      '',
      'Future<void> main() async {',
      '  WidgetsFlutterBinding',
      '    .ensureInitialized();',
      '  await Firebase.initializeApp(',
      '    options: DefaultFirebaseOptions',
      '      .currentPlatform);',
      '  runApp(const FoodLinkApp());',
      '}',
    ],
  },
];

export const CODE_COLORS = {
  plain: '#d5e4e2',
  keyword: '#ffb08a',
  string: '#7ce0c3',
  call: '#ffffff',
  type: '#a9c4ff',
} as const;

const TOKEN =
  /('[^']*'|"[^"]*")|\b(const|export|default|public|class|static|void|new|import|async|await|Future)\b|\b([a-z]\w*)(?=\()|\b([A-Z]\w*)\b/g;

/** Splits a line into coloured runs. Small on purpose: it only has to read these excerpts. */
export function tokenize(line: string): { text: string; color: string }[] {
  const runs: { text: string; color: string }[] = [];
  let last = 0;
  for (const match of line.matchAll(TOKEN)) {
    if (match.index > last) runs.push({ text: line.slice(last, match.index), color: CODE_COLORS.plain });
    const color = match[1]
      ? CODE_COLORS.string
      : match[2]
        ? CODE_COLORS.keyword
        : match[3]
          ? CODE_COLORS.call
          : CODE_COLORS.type;
    runs.push({ text: match[0], color });
    last = match.index + match[0].length;
  }
  if (last < line.length) runs.push({ text: line.slice(last), color: CODE_COLORS.plain });
  return runs;
}
