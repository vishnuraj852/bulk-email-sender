from django.urls import path
from .views import ForgotPasswordView, LoginView, RegisterView, ResendOTPView, ResetPasswordView, TokenRefreshCookieView, VerifyOTPView , LogoutView

urlpatterns = [
    path('signup/', RegisterView.as_view(), name='signup'),
    path('verify-otp/', VerifyOTPView.as_view(), name='verify-otp'),
    path('resend-otp/', ResendOTPView.as_view(), name='resend-otp'),
    path('login/', LoginView.as_view(), name='login'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('token/refresh/', TokenRefreshCookieView.as_view(), name='token_refresh'),
    path('forgot-password/', ForgotPasswordView.as_view(), name='forgot-password'),
path('reset-password/', ResetPasswordView.as_view(), name='reset-password'),
]