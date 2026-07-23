import { User, Ngo, Volunteer, Donation, Notification } from "../models/index.js";
import {
  usersStore,
  ngosStore,
  volunteersStore,
  donationsStore,
  notificationsStore,
} from "../store/index.js";

/**
 * Seeds initial demo data into MongoDB if collections are empty.
 */
export async function seedInitialData() {
  try {
    // 1. Ensure single admin user exists with password Rehan@7002
    const adminEmail = "rehangrg2007@gmail.com";
    let adminUser = await User.findOne({ email: adminEmail });
    if (!adminUser) {
      console.log("🌱 [Seed] Creating single admin user rehangrg2007@gmail.com...");
      await User.create({
        name: "Rehan Admin",
        email: adminEmail,
        role: "admin",
        organization: "RePlate HQ",
        password: "Rehan@7002",
      });
    } else {
      adminUser.role = "admin";
      adminUser.password = "Rehan@7002";
      await adminUser.save();
    }

    const userCount = await User.countDocuments();
    if (userCount <= 1) {
      console.log("🌱 [Seed] Populating MongoDB with initial demo users...");
      for (const u of usersStore) {
        if (u.email.toLowerCase() === adminEmail) continue;
        await User.create({
          name: u.name,
          email: u.email,
          role: u.role,
          organization: u.organization || "",
          password: u.passwordHash, // User model pre-save hook will hash this!
        }).catch(() => {});
      }
    }

    const ngoCount = await Ngo.countDocuments();
    if (ngoCount === 0) {
      console.log("🌱 [Seed] Populating MongoDB with initial NGOs...");
      for (const ngo of ngosStore) {
        await Ngo.create({
          name: ngo.name,
          address: ngo.address,
          lat: ngo.lat,
          lng: ngo.lng,
          capacity: ngo.capacity,
          demandScore: ngo.demandScore,
        });
      }
    }

    const volCount = await Volunteer.countDocuments();
    if (volCount === 0) {
      console.log("🌱 [Seed] Populating MongoDB with initial Volunteers...");
      for (const vol of volunteersStore) {
        await Volunteer.create({
          name: vol.name,
          score: vol.score,
          deliveries: vol.deliveries,
          lat: vol.lat,
          lng: vol.lng,
          available: vol.available,
        });
      }
    }

    const donationCount = await Donation.countDocuments();
    if (donationCount === 0) {
      console.log("🌱 [Seed] Populating MongoDB with initial Donations...");
      for (const d of donationsStore) {
        await Donation.create({
          donorId: d.donorId,
          donorName: d.donorName,
          foodName: d.foodName,
          category: d.category,
          status: d.status,
          quantityServings: d.quantityServings,
          storageMethod: d.storageMethod,
          preparedAt: d.preparedAt,
          pickupDeadline: d.pickupDeadline,
          address: d.address,
          lat: d.lat,
          lng: d.lng,
          timeline: d.timeline,
          ai: d.ai,
        });
      }
    }

    const notifCount = await Notification.countDocuments();
    if (notifCount === 0) {
      console.log("🌱 [Seed] Populating MongoDB with initial Notifications...");
      for (const n of notificationsStore) {
        await Notification.create({
          userId: n.userId,
          title: n.title,
          message: n.message,
          type: n.type,
          read: n.read,
        });
      }
    }

    console.log("✅ [Seed] Database seeding check complete!");
  } catch (err) {
    console.error("⚠️ [Seed Error]", err.message);
  }
}
