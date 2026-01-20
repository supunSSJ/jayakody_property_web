# Google Maps Setup Guide

## Overview
The Property Details page now uses Google Maps to display property locations. Follow these steps to set up Google Maps API.

## Step 1: Get Google Maps API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the following APIs:
   - **Maps JavaScript API** (required)
   - **Geocoding API** (optional, for address to coordinates conversion)
   - **Places API** (optional, for location search)

4. Go to **Credentials** → **Create Credentials** → **API Key**
5. Copy your API key

## Step 2: Configure API Key Restrictions (Recommended)

For security, restrict your API key:

1. Click on your API key in the Credentials page
2. Under **Application restrictions**, select **HTTP referrers (web sites)**
3. Add your domain(s):
   - `http://localhost:5173/*` (for development)
   - `https://yourdomain.com/*` (for production)
4. Under **API restrictions**, select **Restrict key**
5. Select only the APIs you need (Maps JavaScript API, etc.)
6. Click **Save**

## Step 3: Add API Key to Environment Variables

1. Open `frontend/.env` file (create it if it doesn't exist)
2. Add the following line:
   ```
   VITE_GOOGLE_MAPS_API_KEY=your_actual_api_key_here
   ```
3. Replace `your_actual_api_key_here` with your actual API key

## Step 4: Install Dependencies

Run the following command in the `frontend` directory:

```bash
npm install @react-google-maps/api
```

## Step 5: Restart Development Server

After adding the API key, restart your development server:

```bash
npm run dev
```

## Features

The Google Maps integration includes:
- ✅ Interactive map with zoom controls
- ✅ Property location marker
- ✅ Info window showing property title
- ✅ Street View control
- ✅ Map type control (satellite, terrain, etc.)
- ✅ Fullscreen control

## Troubleshooting

### Map not showing
- Check that `VITE_GOOGLE_MAPS_API_KEY` is set in your `.env` file
- Verify the API key is correct
- Check browser console for errors
- Ensure Maps JavaScript API is enabled in Google Cloud Console

### API key errors
- Make sure API restrictions allow your domain
- Check that Maps JavaScript API is enabled
- Verify billing is enabled in Google Cloud Console (free tier available)

## Cost

Google Maps offers a free tier:
- $200 free credit per month
- Maps JavaScript API: Free up to 28,000 loads per month
- After free tier: $7 per 1,000 additional loads

For most small to medium websites, the free tier is sufficient.

## Support

For more information, visit:
- [Google Maps Platform Documentation](https://developers.google.com/maps/documentation)
- [Maps JavaScript API Guide](https://developers.google.com/maps/documentation/javascript)




