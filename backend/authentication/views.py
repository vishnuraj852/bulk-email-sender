from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .serializers import RegisterSerializer
from .models import Profile
from .tasks import send_otp_email
import random
from django.utils import timezone
from django.contrib.auth import get_user_model
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from django.middleware import csrf
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework.permissions import AllowAny
from django.contrib.auth.hashers import make_password
User = get_user_model()

class RegisterView(APIView):
    permission_classes = [] # Allow anyone to sign up

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            otp = str(random.randint(100000, 999999))
            
            # Create/Update profile with OTP
            profile, _ = Profile.objects.get_or_create(user=user)
            profile.otp = otp
            profile.otp_created_at = timezone.now()
            profile.save()

            # Trigger Celery Task
            send_otp_email.delay(user.email, otp)

            return Response({"message": "OTP sent to email."}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class VerifyOTPView(APIView):
    permission_classes = []

    def post(self, request):
        email = request.data.get('email')
        otp = request.data.get('otp')
        
        try:
            user = User.objects.get(email=email)
            profile = user.profile
            if profile.otp == otp and profile.is_otp_valid():
                user.is_active = True
                user.save()
                profile.is_verified = True
                profile.save()
                return Response({"message": "Account verified. You can now login."})
            return Response({"error": "Invalid or expired OTP"}, status=status.HTTP_400_BAD_REQUEST)
        except User.DoesNotExist:
            return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)
        


class ResendOTPView(APIView):
        permission_classes = [] # Publicly accessible

        def post(self, request):
            email = request.data.get('email')
            
            if not email:
                return Response({"error": "Email is required"}, status=status.HTTP_400_BAD_REQUEST)

            try:
                user = User.objects.get(email=email)
                
                # If the user is already verified, don't send anything
                if user.is_active:
                    return Response({"message": "User is already verified. Please login."}, status=status.HTTP_400_BAD_REQUEST)

                # Generate new OTP
                new_otp = str(random.randint(100000, 999999))
                
                # Update the profile
                profile = user.profile
                profile.otp = new_otp
                profile.otp_created_at = timezone.now()
                profile.save()

                # Trigger Celery Task again
                send_otp_email.delay(user.email, new_otp)

                return Response({"message": "A new OTP has been sent to your email."}, status=status.HTTP_200_OK)

            except User.DoesNotExist:
                return Response({"error": "No user found with this email."}, status=status.HTTP_404_NOT_FOUND)
            

class LoginView(APIView):
    permission_classes = []

    def post(self, request):
        email = request.data.get('email')
        password = request.data.get('password')
        
        try:
            user_obj = User.objects.get(email=email)
            user = authenticate(username=user_obj.username, password=password)
            
            if user is not None:
                if not user.is_active:
                    return Response({"error": "Verify OTP first."}, status=401)
                
                # Generate both tokens
                refresh = RefreshToken.for_user(user)
                access_token = str(refresh.access_token)
                refresh_token = str(refresh)

                response = Response({"message": "Login successful"}, status=status.HTTP_200_OK)

                # Set Access Token Cookie (Short lived)
                response.set_cookie(
                    key='access_token',
                    value=access_token,
                    httponly=True,
                    secure=False,
                    samesite='Lax',
                    max_age=3600 # 1 hour
                )

                # Set Refresh Token Cookie (Long lived)
                response.set_cookie(
                    key='refresh_token',
                    value=refresh_token,
                    httponly=True,
                    secure=False,
                    samesite='Lax',
                    max_age=7 * 24 * 3600 # 7 days
                )
                
                return response
            
        except User.DoesNotExist:
            pass

        return Response({"error": "Invalid credentials"}, status=401)
    



class LogoutView(APIView):
    # This ensures the logout logic runs even if the token is already invalid
    permission_classes = [AllowAny] 

    def post(self, request):
        response = Response({"message": "Logged out successfully"}, status=status.HTTP_200_OK)
        response.delete_cookie('access_token')
        response.delete_cookie('refresh_token')
        return response



class TokenRefreshCookieView(APIView):
    permission_classes = []

    def post(self, request):
        # Get refresh token from cookie
        refresh_token = request.COOKIES.get('refresh_token')

        if not refresh_token:
            return Response({"error": "Refresh token missing"}, status=status.HTTP_401_UNAUTHORIZED)

        try:
            # Validate the refresh token and generate new access token
            refresh = RefreshToken(refresh_token)
            new_access_token = str(refresh.access_token)

            response = Response({"message": "Token refreshed"}, status=status.HTTP_200_OK)

            # Set the NEW access token in the cookie
            response.set_cookie(
                key='access_token',
                value=new_access_token,
                httponly=True,
                secure=False,
                samesite='Lax',
                max_age=3600
            )
            return response

        except TokenError:
            return Response({"error": "Invalid or expired refresh token"}, status=status.HTTP_401_UNAUTHORIZED)
        

class ForgotPasswordView(APIView):
    permission_classes = [] # Public

    def post(self, request):
        email = request.data.get('email')
        try:
            user = User.objects.get(email=email)
            otp = str(random.randint(100000, 999999))
            
            profile = user.profile
            profile.otp = otp
            profile.otp_created_at = timezone.now()
            profile.save()

            # Reuse your Celery task
            send_otp_email.delay(user.email, otp)

            return Response({"message": "Password reset OTP sent to email."}, status=status.HTTP_200_OK)
        except User.DoesNotExist:
            # For security, we usually return 200 even if email doesn't exist
            # to prevent email enumeration, but you can choose:
            return Response({"error": "User with this email not found."}, status=status.HTTP_404_NOT_FOUND)

class ResetPasswordView(APIView):
    permission_classes = []

    def post(self, request):
        email = request.data.get('email')
        otp = request.data.get('otp')
        new_password = request.data.get('new_password')
        confirm_password = request.data.get('confirm_password')

        if new_password != confirm_password:
            return Response({"error": "Passwords do not match."}, status=400)

        try:
            user = User.objects.get(email=email)
            profile = user.profile

            if profile.otp == otp and profile.is_otp_valid():
                # CORRECT WAY: This handles hashing AND cleaning up the session
                user.set_password(new_password) 
                user.save()
                
                profile.otp = None
                profile.save()

                return Response({"message": "Password reset successful."}, status=200)
            
            return Response({"error": "Invalid or expired OTP."}, status=400)
        except User.DoesNotExist:
            return Response({"error": "User not found."}, status=404)