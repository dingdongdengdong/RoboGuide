from django.contrib.auth.models import User
from rest_framework.test import APITestCase
from rest_framework import status
from decimal import Decimal
from .models import (
    UserProfile, YouTubeChannel
)

class SearchAPITests(APITestCase):
    def test_search_short_query(self):
        response = self.client.get('/api/search/', {'q': 'a'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data, [])

    def test_search_returns_results(self):
        YouTubeChannel.objects.create(
            name='Test Channel',
            description='test search query',
            category='ai_dl'
        )
        response = self.client.get('/api/search/', {'q': 'test'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertGreater(len(response.data), 0)
        self.assertEqual(response.data[0]['type'], 'channel')

class PortfolioAPITests(APITestCase):
    def test_public_portfolio(self):
        user = User.objects.create_user(username='publicuser', password='pass')
        profile = UserProfile.objects.create(
            user=user, username='publicuser', portfolio_public=True
        )
        response = self.client.get('/api/portfolio/publicuser/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['username'], 'publicuser')

    def test_private_portfolio(self):
        user = User.objects.create_user(username='privateuser', password='pass')
        profile = UserProfile.objects.create(
            user=user, username='privateuser', portfolio_public=False
        )
        response = self.client.get('/api/portfolio/privateuser/')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

class RecommendationsAPITests(APITestCase):
    def test_recommendations_returns_list(self):
        user = User.objects.create_user(username='recuser', password='pass')
        self.client.force_authenticate(user=user)
        profile, _ = UserProfile.objects.get_or_create(user=user, defaults={'username': 'recuser'})
        response = self.client.get('/api/recommendations/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIsInstance(response.data, list)

class CommerceModelTests(APITestCase):
    def test_selling_price_margin_target_25pct(self):
        product = Product(
            sku='ROBOT-ARM-001',
            cost_price=Decimal('100.00')
        )
        self.assertEqual(product.selling_price, Decimal('133.33'))

    def test_selling_price_zero_cost(self):
        product = Product(sku='FREE-ITEM')
        self.assertEqual(product.selling_price, Decimal('0.00'))
