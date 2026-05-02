const admin = require("firebase-admin");

// Load Firebase Service Account Key
const serviceAccount = require(" C:/Users/LENOVO/Documents/my-recipe-app/serviceAccountKey.json");

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

async function setAdminRole(uid) {
    try {
        await admin.auth().setCustomUserClaims(uid, { admin: true });
        console.log(`✅ Admin role assigned to user: ${uid}`);
    } catch (error) {
        console.error("❌ Error assigning admin role:", error);
    }
}

setAdminRole("8IQruf7xSMT4BwhIXhFrNls68cO2");
