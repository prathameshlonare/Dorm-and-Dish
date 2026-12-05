import React from 'react';

export const Routes = ({ children }) => <div>{children}</div>;
export const Route = ({ element }) => element;
export const Navigate = () => null;
export const BrowserRouter = ({ children }) => <div>{children}</div>;
export const useNavigate = () => jest.fn();
export const useLocation = () => ({ pathname: '/' });
export const Link = ({ children, to }) => <a href={to}>{children}</a>;
