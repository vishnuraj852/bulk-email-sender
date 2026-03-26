# serializers.py
from rest_framework import serializers
from django.contrib.auth.models import User

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    confirm_password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        # Remove username from here if you don't want it in the input JSON
        fields = ['email', 'password', 'confirm_password']

    def validate(self, data):
        if data['password'] != data['confirm_password']:
            raise serializers.ValidationError({"password": "Passwords do not match."})
        if User.objects.filter(email=data['email']).exists():
            raise serializers.ValidationError({"email": "Email already registered."})
        return data

    def create(self, validated_data):
        email = validated_data['email']
        # Automatically take the part before @ as username
        generated_username = email.split('@')[0]
        
        # Check if username exists (just in case) and append a random suffix if it does
        if User.objects.filter(username=generated_username).exists():
            import uuid
            generated_username = f"{generated_username}_{uuid.uuid4().hex[:4]}"

        user = User.objects.create_user(
            username=generated_username,
            email=email,
            password=validated_data['password'],
            is_active=False  # User is inactive until OTP is verified
        )
        return user