export function hasAuthToken() {
  return Boolean(
    localStorage.getItem('token') || localStorage.getItem('access_token')
  );
}
