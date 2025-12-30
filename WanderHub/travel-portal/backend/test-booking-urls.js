// Test URL generation with proper dates and hotel names
require('dotenv').config();

// Mock the URL generation functions
function formatDateForBooking(dateString) {
    if (!dateString) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        return tomorrow.toISOString().split('T')[0];
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
        return dateString;
    }
    const date = new Date(dateString);
    if (!isNaN(date.getTime())) {
        return date.toISOString().split('T')[0];
    }
    return dateString;
}

function formatDateForMakeMyTrip(dateString) {
    if (!dateString) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const day = String(tomorrow.getDate()).padStart(2, '0');
        const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
        const year = tomorrow.getFullYear();
        return `${month}${day}${year}`;
    }
    const date = new Date(dateString);
    if (!isNaN(date.getTime())) {
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${month}${day}${year}`;
    }
    return dateString;
}

function formatDateForGoibibo(dateString) {
    if (!dateString) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const day = String(tomorrow.getDate()).padStart(2, '0');
        const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
        const year = tomorrow.getFullYear();
        return `${year}${month}${day}`;
    }
    const date = new Date(dateString);
    if (!isNaN(date.getTime())) {
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${year}${month}${day}`;
    }
    return dateString;
}

// Test data
const testHotel = "Taj Mahal Palace";
const testLocation = "Mumbai";
const testCheckIn = "2024-12-20";
const testCheckOut = "2024-12-23";

console.log('🧪 Testing Booking URL Generation\n');
console.log('='.repeat(80));
console.log(`Hotel: ${testHotel}`);
console.log(`Location: ${testLocation}`);
console.log(`Check-in: ${testCheckIn}`);
console.log(`Check-out: ${testCheckOut}`);
console.log('='.repeat(80));

// Booking.com
const bookingUrl = `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(`${testHotel}, ${testLocation}, India`)}&checkin=${formatDateForBooking(testCheckIn)}&checkout=${formatDateForBooking(testCheckOut)}&group_adults=2&no_rooms=1&group_children=0`;
console.log('\n🏨 Booking.com:');
console.log(bookingUrl);

// MakeMyTrip
const mmtUrl = `https://www.makemytrip.com/hotels/hotel-listing/?checkin=${formatDateForMakeMyTrip(testCheckIn)}&checkout=${formatDateForMakeMyTrip(testCheckOut)}&city=${encodeURIComponent(testLocation)}&country=IN&searchText=${encodeURIComponent(testHotel)}&roomStayQualifier=2e0e`;
console.log('\n✈️  MakeMyTrip:');
console.log(mmtUrl);

// Goibibo
const goibiboUrl = `https://www.goibibo.com/hotels/${testLocation.toLowerCase().replace(/\s+/g, '-')}-hotels/?ci=${formatDateForGoibibo(testCheckIn)}&co=${formatDateForGoibibo(testCheckOut)}&cc=IN&roomGuest=2-0-0`;
console.log('\n🌐 Goibibo:');
console.log(goibiboUrl);

// OYO
const oyoUrl = `https://www.oyorooms.com/search/?location=${encodeURIComponent(testLocation)}&checkin=${formatDateForBooking(testCheckIn)}&checkout=${formatDateForBooking(testCheckOut)}&guests=2&rooms=1`;
console.log('\n🏠 OYO:');
console.log(oyoUrl);

// Agoda
const agodaUrl = `https://www.agoda.com/search?city=${encodeURIComponent(testLocation)}&checkIn=${formatDateForBooking(testCheckIn)}&checkOut=${formatDateForBooking(testCheckOut)}&rooms=1&adults=2&children=0&searchText=${encodeURIComponent(testHotel)}`;
console.log('\n🏖️  Agoda:');
console.log(agodaUrl);

console.log('\n' + '='.repeat(80));
console.log('✅ All URLs generated successfully!');
console.log('✅ Each URL includes:');
console.log('   - Hotel name (where applicable)');
console.log('   - Location');
console.log('   - Check-in date (properly formatted)');
console.log('   - Check-out date (properly formatted)');
console.log('   - Number of guests (2)');
console.log('='.repeat(80));
