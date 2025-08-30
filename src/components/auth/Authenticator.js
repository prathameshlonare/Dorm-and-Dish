import React from 'react';
import { Authenticator as AmplifyAuthenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css'; // Default styling import kara

const Authenticator = ({ children }) => {
  return (
    <AmplifyAuthenticator>
      {({ signOut, user }) => (
        // Login zalyanantar, 'children' (apla page content) render hoil
        children 
      )}
    </AmplifyAuthenticator>
  );
};

export default Authenticator;