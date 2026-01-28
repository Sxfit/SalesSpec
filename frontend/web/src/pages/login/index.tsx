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
        const { id, name, token } = loginUser;
        setLoginUser({ id, name });
        setToken(token);
        toHome();
      }}
    />
  );
}
