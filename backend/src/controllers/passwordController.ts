import { Request, Response } from "express";
import { clearAuthCookie, setAuthCookie } from "../services/authService";
import { refreshCsrfTokenForSession } from "../middleware/csrfMiddleware";
import * as passwordService from "../services/passwordService";

type FailedAuthResult = {
  message?: string;
  errorKey?: string;
};

const sendAuthFailure = (
  res: Response,
  result: FailedAuthResult,
  statusCode = 401
): void => {
  res.status(statusCode).json({
    success: false,
    message: result.message,
    ...(result.errorKey ? { errorKey: result.errorKey } : {}),
  });
};

/**
 * Check if password authentication is enabled
 * Errors are automatically handled by asyncHandler middleware
 */
export const getPasswordEnabled = async (
  req: Request,
  res: Response
): Promise<void> => {
  const result = passwordService.isPasswordEnabled();
  // Return format expected by frontend: password-login capability and context.
  res.json({
    ...result,
    authenticatedRole: req.user?.role ?? null,
    authenticatedUsername: req.user?.username ?? null,
  });
};

/**
 * Verify password for authentication
 * @deprecated Use verifyAdminPassword or verifyVisitorUserLogin. The visitor
 * branch is kept only for legacy shared-password compatibility.
 * Errors are automatically handled by asyncHandler middleware
 */
export const verifyPassword = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { password } = req.body;

  const result = await passwordService.verifyPassword(password);

  if (result.success && result.token && result.role) {
    // Set HTTP-only cookie with authentication token
    const sessionId = setAuthCookie(res, result.token, result.role);
    refreshCsrfTokenForSession(req, res, sessionId);
    // Return format expected by frontend: { success: boolean, role? }
    // Token is now in HTTP-only cookie, not in response body
    res.json({ 
      success: true,
      role: result.role
    });
  } else {
    sendAuthFailure(res, result);
  }
};

/**
 * Verify admin password for authentication
 * Only checks admin password, not visitor password
 * Errors are automatically handled by asyncHandler middleware
 */
export const verifyAdminPassword = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { password } = req.body;

  const result = await passwordService.verifyAdminPassword(password);

  if (result.success && result.token && result.role) {
    // Set HTTP-only cookie with authentication token
    const sessionId = setAuthCookie(res, result.token, result.role);
    refreshCsrfTokenForSession(req, res, sessionId);
    // Return format expected by frontend: { success: boolean, role? }
    // Token is now in HTTP-only cookie, not in response body
    res.json({ 
      success: true,
      role: result.role
    });
  } else {
    sendAuthFailure(res, result);
  }
};

/**
 * Verify visitor password for authentication
 * @deprecated Shared visitor-password compatibility endpoint. Use
 * verifyVisitorUserLogin for named visitor accounts.
 * Errors are automatically handled by asyncHandler middleware
 */
export const verifyVisitorPassword = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { password } = req.body;

  const result = await passwordService.verifyVisitorPassword(password);

  if (result.success && result.token && result.role) {
    // Set HTTP-only cookie with authentication token
    const sessionId = setAuthCookie(res, result.token, result.role);
    refreshCsrfTokenForSession(req, res, sessionId);
    // Return format expected by frontend: { success: boolean, role? }
    // Token is now in HTTP-only cookie, not in response body
    res.json({ 
      success: true,
      role: result.role
    });
  } else {
    sendAuthFailure(res, result);
  }
};

export const verifyVisitorUserLogin = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { username, password } = req.body;

  const result = await passwordService.verifyVisitorUserLogin(
    username,
    password
  );

  if (result.success && result.token && result.role) {
    const sessionId = setAuthCookie(res, result.token, result.role);
    refreshCsrfTokenForSession(req, res, sessionId);
    res.json({
      success: true,
      role: result.role,
      username: result.username,
    });
  } else {
    sendAuthFailure(res, result);
  }
};

/**
 * Re-authenticate an already-authenticated admin for sensitive settings actions.
 * Errors are automatically handled by asyncHandler middleware.
 */
export const confirmAdminPassword = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { password } = req.body;

  const result = await passwordService.confirmAdminPassword(password);

  if (result.success) {
    res.json({ success: true });
    return;
  }

  sendAuthFailure(res, result);
};

/**
 * Logout endpoint - clears authentication cookies
 * Errors are automatically handled by asyncHandler middleware
 */
export const logout = async (
  req: Request,
  res: Response
): Promise<void> => {
  clearAuthCookie(res);
  refreshCsrfTokenForSession(req, res);
  res.json({ success: true, message: "Logged out successfully" });
};
