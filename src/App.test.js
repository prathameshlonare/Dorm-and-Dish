import App from './App';

test('app imports correctly', () => {
  // Simple test to verify App component can be imported
  expect(App).toBeDefined();
  expect(typeof App).toBe('function');
});
