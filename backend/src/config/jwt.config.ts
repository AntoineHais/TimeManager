export const jwtConfig = {
  accessTokenExpiry: '15m',
  refreshTokenExpiry: '7d',
  secret: process.env.JWT_SECRET || 'your_jwt_secret_change_in_production',
  refreshSecret: process.env.JWT_REFRESH_SECRET || 'your_refresh_secret_change_in_production'
};

export default jwtConfig;
