import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { Amplify } from 'aws-amplify';
import '@aws-amplify/ui-react/styles.css';
import { BrowserRouter } from 'react-router-dom';



Amplify.configure({
  Auth: {
    Cognito: {
      // Tumcha AWS Region, e.g., 'eu-north-1'
      region: 'eu-north-1', 
      // Tumcha Cognito User Pool ID
      userPoolId: 'eu-north-1_kel3wdfhy', 
      // Tumcha Cognito App Client ID
      userPoolClientId: '4t5o07mbldbb26mmv1bilhonvh', 
    }
  },
  API: {
    REST: {
      'StudentAccommodationAPI': {
        endpoint: 'https://z4o974ljo4.execute-api.eu-north-1.amazonaws.com/mvp',
        region: 'eu-north-1',
        // HI LINE KHUP MAHATVACHI AHE
        authorizationType: 'AMAZON_COGNITO_USER_POOLS' 
      }
    }
  }
});


const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <BrowserRouter>
    <App />
    </BrowserRouter>
  </React.StrictMode>
);
