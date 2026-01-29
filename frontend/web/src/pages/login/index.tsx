import { setLoginUser, setToken, toHome } from '@/commons';
import { config } from '@/config-hoc';
import { CoGoPortalLogin } from '@rc-lib/portal';
import pck from '../../../package.json';

export default config({
  auth: false,
  layout: false,
})(Login);

function Login() {
  return (
    <CoGoPortalLogin
      title={pck.title}
      onLogin={(loginUser) => {
        const { id, name, token, deptId, isManager } = loginUser as {
          id: number | string;
          name: string;
          token: string;
          deptId?: number;
          isManager?: boolean;
        };
        setLoginUser({ id, name, deptId, isManager });
        setToken(token);
        toHome();
      }}
    />
  );
}
