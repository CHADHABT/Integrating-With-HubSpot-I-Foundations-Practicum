const express = require('express');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('public'));
app.set('view engine', 'pug');

// HubSpot API configuration
const HUBSPOT_ACCESS_TOKEN = process.env.HUBSPOT_ACCESS_TOKEN;
const HUBSPOT_API_BASE = 'https://api.hubapi.com';
const CUSTOM_OBJECT_TYPE = 'p_pets'; // Your custom object endpoint

// Homepage route - displays all pets in a table
app.get('/', async (req, res) => {
    try {
        const response = await axios.get(
            `${HUBSPOT_API_BASE}/crm/v3/objects/${CUSTOM_OBJECT_TYPE}`,
            {
                headers: {
                    'Authorization': `Bearer ${HUBSPOT_ACCESS_TOKEN}`,
                    'Content-Type': 'application/json'
                },
                params: {
                    properties: 'name,type,description'
                }
            }
        );

        const pets = response.data.results || [];
        
        res.render('homepage', {
            title: 'Pet Records | HubSpot Practicum',
            pets: pets
        });
    } catch (error) {
        console.error('Error fetching pets:', error.response?.data || error.message);
        res.render('homepage', {
            title: 'Pet Records | HubSpot Practicum',
            pets: [],
            error: 'Failed to fetch pet records'
        });
    }
});

// Form route - displays the form to add/update pets
app.get('/update-cobj', async (req, res) => {
    try {
        const petId = req.query.id;
        let petData = null;
        
        // If ID is provided, fetch existing pet data for updating
        if (petId) {
            const response = await axios.get(
                `${HUBSPOT_API_BASE}/crm/v3/objects/${CUSTOM_OBJECT_TYPE}/${petId}`,
                {
                    headers: {
                        'Authorization': `Bearer ${HUBSPOT_ACCESS_TOKEN}`,
                        'Content-Type': 'application/json'
                    },
                    params: {
                        properties: 'name,type,description'
                    }
                }
            );
            petData = response.data;
        }
        
        res.render('updates', {
            title: 'Update Custom Object Form | Integrating With HubSpot I Practicum',
            pet: petData,
            isUpdate: !!petId
        });
    } catch (error) {
        console.error('Error fetching pet for update:', error.response?.data || error.message);
        res.render('updates', {
            title: 'Update Custom Object Form | Integrating With HubSpot I Practicum',
            error: 'Failed to fetch pet data for update.'
        });
    }
});

// Form submission route - creates or updates pet record
app.post('/update-cobj', async (req, res) => {
    try {
        const { name, type, description, petId } = req.body;
        
        const petData = {
            properties: {
                name: name,
                type: type,
                description: description
            }
        };

        if (petId) {
            // Update existing record
            await axios.patch(
                `${HUBSPOT_API_BASE}/crm/v3/objects/${CUSTOM_OBJECT_TYPE}/${petId}`,
                petData,
                {
                    headers: {
                        'Authorization': `Bearer ${HUBSPOT_ACCESS_TOKEN}`,
                        'Content-Type': 'application/json'
                    }
                }
            );
        } else {
            // Create new record
            await axios.post(
                `${HUBSPOT_API_BASE}/crm/v3/objects/${CUSTOM_OBJECT_TYPE}`,
                petData,
                {
                    headers: {
                        'Authorization': `Bearer ${HUBSPOT_ACCESS_TOKEN}`,
                        'Content-Type': 'application/json'
                    }
                }
            );
        }

        // Redirect back to homepage after successful creation/update
        res.redirect('/');
    } catch (error) {
        console.error('Error saving pet record:', error.response?.data || error.message);
        res.render('updates', {
            title: 'Update Custom Object Form | Integrating With HubSpot I Practicum',
            error: 'Failed to save pet record. Please try again.',
            pet: req.body
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

module.exports = app;