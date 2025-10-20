// Sample neighborhood data for testing purposes
export const sampleNearbyPlaces = {
  "school": [
    {
      "Other Schools": [
        {
          "name": "Smartkidz Play School - Pre School, Kempapura",
          "location": {
            "lat": 12.946997,
            "lng": 77.6743951
          },
          "rating": 5,
          "address": "opp. Pearl paradise layout, Plot No.5, v-step road, opp. Pearl paradise layout, Yemlur Road, Kempapura, Bengaluru",
          "reviews": 32,
          "icon": "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/school-71.png",
          "place_id": "ChIJQcNf25QTrjsRni-3Z__MA30",
          "category": "Other Schools"
        },
        {
          "name": "Kinder Craft Play School",
          "location": {
            "lat": 12.9681875,
            "lng": 77.7041077
          },
          "rating": 5,
          "address": "XP93+7JH, 3rd Cross Road, Chinnapanahalli, Dodda Nekkundi Extension, Bengaluru",
          "reviews": 7,
          "icon": "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/school-71.png",
          "place_id": "ChIJDRoC6isSrjsRZPZ7ZPz6opA",
          "category": "Other Schools"
        }
      ],
      "Kindergarten": [
        {
          "name": "SunKidz Munnekollal - Preschool, Montessori, Kindergarten, Day Care Center",
          "location": {
            "lat": 12.9535177,
            "lng": 77.70561219999999
          },
          "rating": 4.9,
          "address": "apartments, number 25, opposite to Ittina Abha, Munnekollal, Bengaluru",
          "reviews": 42,
          "icon": "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/school-71.png",
          "place_id": "ChIJi8lHADMSrjsRvWqeWLKUYdU",
          "category": "Kindergarten"
        }
      ]
    }
  ],
  "grocery_or_supermarket": [
    {
      "name": "Fresh Buy",
      "location": {
        "lat": 12.972154,
        "lng": 77.655367
      },
      "rating": 5,
      "address": "No: 1098/1, Shri Shamanna Complex, 1st A Cross, 2nd Main, Behind Durga Temple, Sishu Griha School Road, Bhoomi Reddy Colony, New Tippasandra, Bengaluru",
      "reviews": 1,
      "icon": "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/shopping-71.png",
      "place_id": "ChIJveRIF1URrjsRRxrBJbx4A9g",
      "category": null
    },
    {
      "name": "D Mart",
      "location": {
        "lat": 12.9555795,
        "lng": 77.7286282
      },
      "rating": 4.2,
      "address": "252, Varthur Main Road, Patel Narayanswamy Layout, Siddapura, Whitefield, Bengaluru",
      "reviews": 57211,
      "icon": "https://maps.gstatic.com/mapfiles/place_api/icons/v1/png_71/shopping-71.png",
      "place_id": "ChIJA7wj8BMSrjsROKK4nf2PcCA",
      "category": null
    }
  ]
};

// For testing purposes - transforms the sample data to the expected format
export const getTransformedSampleData = () => {
  return sampleNearbyPlaces;
};