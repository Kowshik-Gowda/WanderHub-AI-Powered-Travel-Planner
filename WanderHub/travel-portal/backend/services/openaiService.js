// backend/services/openaiService.js
require('dotenv').config();
const OpenAI = require('openai');

const OPENAI_KEY = process.env.OPENAI_API_KEY || null;

// Initialize client (only if key present)
let client = null;
if (OPENAI_KEY) {
  client = new OpenAI({ apiKey: OPENAI_KEY });
}

/**
 * Generate a comprehensive travel itinerary using OpenAI with weather and places context
 * @param {Object} params - Itinerary parameters
 * @returns {Promise<Object>} Structured itinerary data
 */
async function generateItinerary(params) {
  const {
    destination = 'Unknown destination',
    days = 1,
    preferences = '',
    budget = 'N/A',
    weatherData = null,
    placesData = null,
    restaurantData = null,
    origin = null,
    dietaryPreference = 'both'
  } = params;

  if (!client) {
    throw new Error('OpenAI API key is not configured');
  }

  // Sanitize and validate inputs
  const daysNum = Number(days) || 1;
  const safeDestination = String(destination || 'Unknown destination');
  const safePreferences = String(preferences || 'top tourist attractions and local experiences');
  const safeBudget = String(budget || 'moderate');

  // Build enhanced context
  let weatherContext = '';
  if (weatherData && weatherData.length > 0) {
    weatherContext = '\n\nWeather Forecast:\n';
    weatherData.forEach((day, idx) => {
      weatherContext += `Day ${idx + 1}: ${day.description}, High: ${day.tempMax}°C, Low: ${day.tempMin}°C\n`;
    });
  }

  // Parse budget strictly
  const budgetNum = parseInt(safeBudget.replace(/[^0-9]/g, ''));
  const hasSpecificBudget = !isNaN(budgetNum) && budgetNum > 0;

  // Create budget instruction
  let budgetInstruction = `B. Budget: ${safeBudget ? `₹${safeBudget}` : 'moderate'}`;
  if (hasSpecificBudget) {
    budgetInstruction += `\n   ⚠️ STRICT BUDGET RULE: The final 'totalEstimatedCost' MUST be between ₹${Math.max(0, budgetNum - 500)} and ₹${budgetNum + 500}. You MUST adjust meal/activity costs to meet this target.`;
  }

  let placesContext = '';
  if (placesData && placesData.length > 0) {
    placesContext = '\n\nPopular attractions in ' + safeDestination + ':\n';
    placesData.slice(0, 10).forEach(place => {
      placesContext += `- ${place.name}${place.rating ? ` (${place.rating}★)` : ''}${place.vicinity ? ` - ${place.vicinity}` : ''}\n`;
    });
  }

  let restaurantContext = '';
  if (restaurantData && restaurantData.length > 0) {
    restaurantContext = '\n\nPopular restaurants and eateries in ' + safeDestination + ':\n';
    restaurantData.slice(0, 15).forEach(restaurant => {
      restaurantContext += `- ${restaurant.name}${restaurant.rating ? ` (${restaurant.rating}★)` : ''}${restaurant.vicinity ? ` - ${restaurant.vicinity}` : ''}\n`;
    });
  }

  const systemPrompt = `You are an expert travel planner with deep knowledge of destinations worldwide. Create detailed, practical itineraries with SPECIFIC place names, addresses, and entrance fees. NEVER use generic descriptions.`;

  // Build dietary preference context
  let dietaryContext = '';
  if (dietaryPreference === 'veg') {
    dietaryContext = '\n⚠️ DIETARY REQUIREMENT: User is VEGETARIAN. All meal recommendations MUST be vegetarian-only restaurants or restaurants with excellent vegetarian options. DO NOT recommend non-vegetarian dishes.';
  } else if (dietaryPreference === 'non-veg') {
    dietaryContext = '\n⚠️ DIETARY PREFERENCE: User prefers NON-VEGETARIAN food. Include meat, seafood, and diverse cuisine options in meal recommendations.';
  }

  const userPrompt = `Create a comprehensive ${daysNum}-day travel itinerary for ${safeDestination}.

Travel Details:
- Destination: ${safeDestination}
${origin ? `- Starting from: ${origin}` : ''}
- Duration: ${daysNum} days
- ${budgetInstruction}
- Interests: ${safePreferences}
${dietaryContext}
${weatherContext}
${placesContext}
${restaurantContext}

⚠️ CRITICAL INSTRUCTIONS - READ CAREFULLY:

0. **EXACT DURATION**: You MUST generate a "days" array with length EXACTLY equal to ${daysNum}. Do not stop early. If you run out of ideas, suggest relaxation or shopping days.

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

6. ${!preferences ? 'Focus on the TOP MUST-VISIT attractions in ' + safeDestination : ''}

7. ALL COSTS in Indian Rupees (₹)

8. Include complete ADDRESS for each activity.

9. Include ENTRANCE FEE for each activity (use "Free" if no fee, "N/A" if unknown).

Please provide a detailed itinerary in JSON format:
{
  "destination": "${safeDestination}",
  "overview": "Brief 2-3 sentence overview of the trip highlighting main experiences",
  "days": [
    {
      "day": 1,
      "title": "Descriptive day title",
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
  "totalEstimatedCost": "${hasSpecificBudget ? `₹${budgetNum}` : `₹${daysNum * 3000}`}",
  "packingList": ["Essential item 1", "Essential item 2", "Essential item 3"],
  "travelTips": ["Important tip 1", "Important tip 2", "Important tip 3"]
}

Make it engaging, practical, and use ONLY specific place names from the attractions list or your knowledge of ${safeDestination}.`;

  try {
    const completion = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.7,
      max_tokens: 4000,
      response_format: { type: "json_object" }
    });

    const content = completion.choices[0].message.content.trim();

    try {
      let itinerary = JSON.parse(content);

      // ENFORCE BUDGET: Adjust costs to match user budget (±500 INR tolerance)
      if (hasSpecificBudget) {
        console.log(`Enforcing strict budget: ₹${budgetNum}`);
        itinerary = enforceBudget(itinerary, budgetNum);
      }

      return itinerary;
    } catch (parseError) {
      console.error('Failed to parse OpenAI JSON response:', parseError);
      return createFallbackItinerary(safeDestination, daysNum, safeBudget);
    }
  } catch (err) {
    console.error('OpenAI API Error:', err?.message ?? err);
    if (err?.response?.data) {
      console.error('OpenAI response data:', JSON.stringify(err.response.data, null, 2));
    }
    throw new Error('Failed to generate itinerary: ' + (err.message || 'Unknown error'));
  }
}

/**
 * Generate a simple fallback itinerary if OpenAI fails
 */
function createFallbackItinerary(destination, days, budget) {
  const fallbackDays = [];

  for (let i = 1; i <= days; i++) {
    fallbackDays.push({
      day: i,
      title: i === 1 ? 'Arrival & Exploration' : i === days ? 'Final Day & Departure' : `Day ${i} - Discover ${destination}`,
      activities: [
        {
          time: '09:00 AM',
          activity: 'Morning exploration',
          address: destination,
          description: `Explore the main attractions of ${destination}`,
          duration: '3 hours',
          cost: '₹800',
          entranceFee: 'N/A',
          tips: 'Start early to avoid crowds'
        },
        {
          time: '02:00 PM',
          activity: 'Afternoon activities',
          address: destination,
          description: 'Visit local markets and cultural sites',
          duration: '3 hours',
          cost: '₹500',
          entranceFee: 'N/A',
          tips: 'Try local cuisine'
        }
      ],
      meals: {
        breakfast: 'Local café (₹300)',
        lunch: 'Traditional restaurant (₹500)',
        dinner: 'Recommended dining (₹800)'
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
    days: fallbackDays,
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

module.exports = {
  generateItinerary
};
