import { RequireSession } from '../../../src/features/auth/presentation/components/RequireSession';
import ChatScreen from '../../../src/features/chat/presentation/screens/ChatScreen';

export default function ChatRoute() {
  return <RequireSession><ChatScreen /></RequireSession>;
}
