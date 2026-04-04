import { EditorWorkspace } from '@/components/editor/editor-workspace';

export const metadata = {
  title: '프롬프트 에디터 — PromptForge',
  description: '실시간 AI 기법 추천과 품질 분석으로 프롬프트를 작성하고 최적화하세요.',
};

export default function EditorPage() {
  return <EditorWorkspace />;
}
