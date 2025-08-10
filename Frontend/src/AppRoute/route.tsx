import SignIn from "../Login/SignIn";
import SignUp from "../Login/SignUp";
import ChatApp from "../ChatBot/ChatApp";

const routes = [
  {
    path: "/signin",
    element: <SignIn />,
  },
  {
    path: "/signup",
    element: <SignUp />,
  },
  {
    path: "/chatapp",
    element: <ChatApp />,
  },
];

export default routes;
