// backend/services/groqService.js
const Groq = require('groq-sdk');

const GROQ_API_KEY = process.env.GROQ_API_KEY || null;
let groq = null;

if (GROQ_API_KEY) {
    groq = new Groq({ apiKey: GROQ_API_KEY });
}

/**
 * Generate a comprehensive travel itinerary using Groq AI (Llama 3.3)
 * @param {Object} params - Itinerary parameters
 * @returns {Promise<Object>} Structured itinerary data
 */
async function generateItinerary(params) {
    const {
        destination = 'Unknown destination',
        days = 1,
        preferences = '',
        budget = 'moderate',
        weatherData = null,
        placesData = null,
        restaurantData = null,
        origin = null,
        dietaryPreference = 'both'
    } = params;

    if (!groq) {
        console.warn('Groq API key not configured, using fallback');
        return createFallbackItinerary(destination, days, budget);
    }

    // Build context from weather and places
    let weatherContext = '';
    if (weatherData && weatherData.length > 0) {
        weatherContext = `\n\nWeather forecast for ${destination}:\n`;
        weatherData.forEach((day, idx) => {
            weatherContext += `Day ${idx + 1}: ${day.description}, High: ${day.tempMax}°C, Low: ${day.tempMin}°C\n`;
        });
    }

    let placesContext = '';
    if (placesData && placesData.length > 0) {
        placesContext = `\n\nPopular attractions in ${destination}:\n`;
        placesData.slice(0, 10).forEach(place => {
            placesContext += `- ${place.name}${place.rating ? ` (${place.rating}★)` : ''}${place.vicinity ? ` - ${place.vicinity}` : ''}\n`;
        });
        console.log(`Including ${Math.min(10, placesData.length)} attractions in AI context`);
    } else {
        console.log('No places data available - AI will use its knowledge of the destination');
        placesContext = `\n\n⚠️ IMPORTANT: Use your knowledge of ${destination} to suggest REAL, SPECIFIC tourist attractions, landmarks, and places. Research and include the most popular and famous places in ${destination}.\n`;
    }

    let restaurantContext = '';
    if (restaurantData && restaurantData.length > 0) {
        restaurantContext = `\n\nPopular restaurants and eateries in ${destination}:\n`;
        restaurantData.slice(0, 15).forEach(restaurant => {
            restaurantContext += `- ${restaurant.name}${restaurant.rating ? ` (${restaurant.rating}★)` : ''}${restaurant.vicinity ? ` - ${restaurant.vicinity}` : ''}\n`;
        });
        console.log(`Including ${Math.min(15, restaurantData.length)} restaurants in AI context`);
    } else {
        console.log('No restaurant data available - AI will use its knowledge');
        restaurantContext = `\n\n⚠️ IMPORTANT: Use your knowledge of ${destination} to suggest REAL, SPECIFIC restaurants and eateries. Include famous local restaurants and popular dining spots in ${destination}.\n`;
    }

    // Build dietary preference context
    let dietaryContext = '';
    if (dietaryPreference === 'veg') {
        dietaryContext = '\n⚠️ DIETARY REQUIREMENT: User is VEGETARIAN. All meal recommendations MUST be vegetarian-only restaurants or restaurants with excellent vegetarian options. DO NOT recommend non-vegetarian dishes.';
    } else if (dietaryPreference === 'non-veg') {
        dietaryContext = '\n⚠️ DIETARY PREFERENCE: User prefers NON-VEGETARIAN food. Include meat, seafood, and diverse cuisine options in meal recommendations.';
    }

    // Check if budget is numeric and parse it
    const budgetNum = parseInt(String(budget).replace(/[^0-9]/g, ''));
    const hasSpecificBudget = !isNaN(budgetNum) && budgetNum > 0;

    // Create budget instruction
    let budgetInstruction = `B. Budget: ${budget ? `₹${budget}` : 'moderate'}`;
    if (hasSpecificBudget) {
        budgetInstruction += `\n   ⚠️ STRICT BUDGET RULE: The final 'totalEstimatedCost' MUST be between ₹${Math.max(0, budgetNum - 500)} and ₹${budgetNum + 500}. You MUST adjust meal/activity costs to meet this target.`;
    }

    const prompt = `You are an expert travel planner with extensive knowledge of tourist destinations worldwide. Create a detailed ${days}-day itinerary for ${destination}.

Trip Details:
- Destination: ${destination}
${origin ? `- Starting from: ${origin}` : ''}
- Duration: ${days} days
- ${budgetInstruction}
- Interests: ${preferences || 'top tourist attractions and local experiences'}
${dietaryContext}
${weatherContext}
${placesContext}
${restaurantContext}

⚠️ CRITICAL INSTRUCTIONS - READ CAREFULLY:

0. **EXACT DURATION**: You MUST generate a "days" array with length EXACTLY equal to ${days}. Do not stop early. If you run out of ideas, suggest relaxation or shopping days.

1. **PACKED ITINERARY**: Include at least **6-8 specific activities per day** (Morning, Afternoon, Evening, Night). Minimize travel time between them.

2. **ACCURATE MATH & BUDGET (CRITICAL)**: 
   - You MUST verify your math. 
   - 'dailyCost' MUST = Sum(all activity costs) + Sum(all meal costs).
   - 'totalEstimatedCost' MUST = Sum(all 'dailyCost').
   ${hasSpecificBudget ? `- **TARGET TOTAL COST**: Your final 'totalEstimatedCost' MUST be close to ₹${budgetNum} (Range: ₹${Math.max(0, budgetNum - 500)} - ₹${budgetNum + 500}). This is MANDATORY.` : ''}
   - Provide realistic, specific costs in INR. If the budget is tight, suggest street food or free activities. If high, suggest fine dining and private tours.

3. **SPECIFIC PLACE NAMES ONLY**:
   - NEVER use generic names like "Visit Temple" or "Local Market".
   - Use EXACT names: "Visit Kapaleeshwarar Temple", "Shop at Pondy Bazaar".

4. **MEAL COSTS**:
   - Include realistic costs for EVERY meal. 
   - Format: "Restaurant Name (₹Price)"

5. **REALISM**:
   - Do not hallucinate places. Use the provided list or your internal knowledge of real locations.
   - Group nearby activities to minimize travel time.

Please provide a comprehensive itinerary in JSON format with this exact structure:
{
  "destination": "${destination}",
  "overview": "Brief 2-3 sentence overview...",
  "days": [
    {
      "day": 1,
      "title": "Descriptive title",
      "activities": [
        {
          "time": "09:00 AM",
          "activity": "Visit [Specific Place Name]",
          "address": "[Real Address]",
          "description": "...",
          "duration": "2 hours",
          "cost": "₹500",
          "entranceFee": "₹50",
          "tips": "..."
        },
        { "time": "11:30 AM", "activity": "...", "cost": "₹200", "entranceFee": "...", "tips": "..." },
        { "time": "02:00 PM", "activity": "...", "cost": "₹300", "entranceFee": "...", "tips": "..." },
        { "time": "04:30 PM", "activity": "...", "cost": "₹150", "entranceFee": "...", "tips": "..." },
        { "time": "07:00 PM", "activity": "...", "cost": "₹1000", "entranceFee": "...", "tips": "..." }
      ],
      "meals": {
        "breakfast": "Brahmin's Coffee Bar - Idli Vada (₹150)",
        "lunch": "MTR - Thali (₹450)",
        "dinner": "Vidyarthi Bhavan - Dosa (₹250)"
      },
      "dailyCost": "₹3000"
    }
  ],
  "totalEstimatedCost": "${hasSpecificBudget ? `₹${budgetNum}` : `₹${days * 3000}`}",
  "packingList": ["Comfortable shoes", "Power bank", "..."],
  "travelTips": ["Tip 1", "Tip 2", "..."]
}

IMPORTANT: Return ONLY the JSON object, no additional text or markdown formatting. Validate that your math is correct and matches the budget constraint.`;

    try {
        console.log('Sending request to Groq AI...');

        const chatCompletion = await groq.chat.completions.create({
            messages: [
                {
                    role: 'system',
                    content: 'You are an expert travel planner. Always respond with valid JSON only, no markdown or additional text.'
                },
                {
                    role: 'user',
                    content: prompt
                }
            ],
            model: 'llama-3.3-70b-versatile',
            temperature: 0.7,
            max_tokens: 4000,
        });

        const responseText = chatCompletion.choices[0]?.message?.content || '';
        console.log('Groq API response received');

        // Try to extract JSON from response
        let jsonMatch = responseText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            try {
                let itinerary = JSON.parse(jsonMatch[0]);
                console.log('Successfully parsed Groq response as JSON');

                // ENFORCE BUDGET: Adjust costs to match user budget (±500 INR tolerance)
                if (hasSpecificBudget) {
                    console.log(`Enforcing strict budget: ₹${budgetNum}`);
                    itinerary = enforceBudget(itinerary, budgetNum);
                }

                return itinerary;
            } catch (parseError) {
                console.error('JSON parsing error:', parseError.message);
                return createFallbackItinerary(destination, days, budget);
            }
        }

        // If no JSON found, create fallback
        console.warn('No JSON found in Groq response, using fallback');
        return createFallbackItinerary(destination, days, budget);

    } catch (error) {
        console.error('Groq API Error:', error.message);

        // Check for specific error types
        if (error.message.includes('API key')) {
            throw new Error('Groq API key is invalid or not configured');
        } else if (error.message.includes('quota') || error.message.includes('rate limit')) {
            throw new Error('Groq API rate limit exceeded');
        }

        // Return fallback for other errors
        return createFallbackItinerary(destination, days, budget);
    }
}

/**
 * Create a fallback itinerary when AI is unavailable
 */
function createFallbackItinerary(destination, days, budget) {
    console.log('Creating fallback itinerary');

    const daysArray = [];
    for (let i = 1; i <= days; i++) {
        daysArray.push({
            day: i,
            title: i === 1 ? 'Arrival & City Exploration' :
                i === days ? 'Final Day & Departure' :
                    `Day ${i} - Discover ${destination}`,
            activities: [
                {
                    time: '09:00 AM',
                    activity: 'Morning sightseeing',
                    description: `Explore the main attractions and landmarks of ${destination}`,
                    duration: '3 hours',
                    cost: '₹800',
                    tips: 'Start early to avoid crowds and make the most of your day'
                },
                {
                    time: '01:00 PM',
                    activity: 'Afternoon cultural experience',
                    description: 'Visit museums, galleries, or local markets',
                    duration: '2 hours',
                    cost: '₹500',
                    tips: 'Take your time to immerse yourself in the local culture'
                },
                {
                    time: '06:00 PM',
                    activity: 'Evening leisure',
                    description: 'Relax and enjoy the local nightlife or dining scene',
                    duration: '2 hours',
                    cost: '₹1000',
                    tips: 'Try local specialties and interact with locals'
                }
            ],
            meals: {
                breakfast: 'Local café or hotel breakfast (₹300)',
                lunch: 'Popular local restaurant (₹500)',
                dinner: 'Traditional cuisine restaurant (₹800)'
            },
            dailyCost: budget === 'luxury' ? '₹8000' : budget === 'budget' ? '₹2000' : '₹4000'
        });
    }

    const totalCost = budget === 'luxury' ? days * 8000 :
        budget === 'budget' ? days * 2000 :
            days * 4000;

    return {
        destination,
        overview: `A ${days}-day adventure exploring the best of ${destination}. Experience local culture, cuisine, and attractions at a ${budget} budget level.`,
        days: daysArray,
        totalEstimatedCost: `₹${totalCost}`,
        packingList: [
            'Comfortable walking shoes',
            'Camera or smartphone',
            'Travel documents and copies',
            'Weather-appropriate clothing',
            'Portable charger',
            'Travel adapter'
        ],
        travelTips: [
            'Book accommodations and major attractions in advance',
            'Learn a few basic phrases in the local language',
            'Try local street food and traditional dishes',
            'Respect local customs and dress codes',
            'Keep copies of important documents',
            'Stay hydrated and take breaks when needed'
        ]
    };
}

/**
 * Programmatically adjust itinerary costs to exactly match the target budget
 */
function enforceBudget(itinerary, targetBudget) {
    try {
        let currentTotal = 0;
        let adjustableItems = [];

        // 1. Calculate current total and collect adjustable items
        itinerary.days.forEach(day => {
            // Activities
            if (day.activities) {
                day.activities.forEach(act => {
                    const price = parseInt(String(act.cost).replace(/[^0-9]/g, '')) || 0;
                    currentTotal += price;
                    if (price > 0) adjustableItems.push({ item: act, type: 'activity', currentPrice: price });
                });
            }
            // Meals
            if (day.meals) {
                Object.keys(day.meals).forEach(mealType => {
                    const mealStr = day.meals[mealType];
                    const priceMatch = mealStr.match(/₹\s*(\d+)/);
                    const price = priceMatch ? parseInt(priceMatch[1]) : 150; // default if missing
                    currentTotal += price;
                    adjustableItems.push({ item: day.meals, key: mealType, val: mealStr, type: 'meal', currentPrice: price });
                });
            }
        });

        console.log(`Original AI Cost: ₹${currentTotal}, Target: ₹${targetBudget}`);

        // 2. Adjust if outside range (+/- 500)
        if (Math.abs(currentTotal - targetBudget) > 500 && adjustableItems.length > 0) {
            const diff = targetBudget - currentTotal;
            const adjustmentPerItem = diff / adjustableItems.length;

            console.log(`Adjusting ${adjustableItems.length} items by approx ₹${adjustmentPerItem.toFixed(2)} each`);

            adjustableItems.forEach(entry => {
                let newPrice = Math.max(50, Math.round((entry.currentPrice + adjustmentPerItem) / 10) * 10); // Min ₹50, round to 10

                if (entry.type === 'activity') {
                    entry.item.cost = `₹${newPrice}`;
                } else if (entry.type === 'meal') {
                    // Replace price in string "Restaurant (₹500)"
                    entry.item[entry.key] = entry.val.replace(/₹\s*\d+/, `₹${newPrice}`);
                    if (!entry.item[entry.key].includes('₹')) entry.item[entry.key] += ` (₹${newPrice})`;
                }
            });
        }

        // 3. Recalculate totals to be exact
        let finalTotal = 0;
        itinerary.days.forEach(day => {
            let dayCost = 0;
            // Sum activities
            if (day.activities) {
                day.activities.forEach(act => {
                    dayCost += parseInt(String(act.cost).replace(/[^0-9]/g, '')) || 0;
                });
            }
            // Sum meals
            if (day.meals) {
                Object.values(day.meals).forEach(mealStr => {
                    const match = mealStr.match(/₹\s*(\d+)/);
                    if (match) dayCost += parseInt(match[1]);
                });
            }
            day.dailyCost = `₹${dayCost}`;
            finalTotal += dayCost;
        });

        itinerary.totalEstimatedCost = `₹${finalTotal}`;
        console.log(`Final Adjusted Cost: ₹${finalTotal}`);

        return itinerary;
    } catch (e) {
        console.error('Error enforcing budget:', e);
        return itinerary; // Return original on error
    }
}

module.exports = { generateItinerary };
