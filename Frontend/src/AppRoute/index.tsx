import React from "react";
import { useRoutes } from "react-router-dom";
import Layout from "../Layout";
import routes from "./route";

const AppRoute: React.FC = () => {
  const element = useRoutes([
    {
      element: <Layout />,
      children: routes,
    },
  ]);

  return element;
};

export default AppRoute;
