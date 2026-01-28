import { config } from '@/config-hoc';
import Home from './home';

export default config({})(Index);

function Index() {
  return <Home />;
}
