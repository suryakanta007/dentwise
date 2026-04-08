import { PrismaClient, Gender } from "@prisma/client";

const prisma = new PrismaClient();

function generateAvatar(name: string, gender: Gender): string {
    const seed = name.toLowerCase().replace(/\s+/g, "-");
    const style = gender === "MALE" ? "adventurer" : "adventurer-neutral";
    return `https://api.dicebear.com/7.x/${style}/svg?seed=${seed}`;
}

const doctors = [
    {
        name: "Dr. James Carter",
        email: "james.carter@dentwise.com",
        phone: "+1 (555) 101-2030",
        speciality: "General Dentistry",
        bio: "Over 15 years of experience in general dentistry, focusing on preventive care and patient comfort.",
        gender: Gender.MALE,
        isActive: true,
    },
    {
        name: "Dr. Sarah Mitchell",
        email: "sarah.mitchell@dentwise.com",
        phone: "+1 (555) 202-3040",
        speciality: "Orthodontics",
        bio: "Specialist in braces and clear aligners with a passion for creating beautiful, confident smiles.",
        gender: Gender.FEMALE,
        isActive: true,
    },
    {
        name: "Dr. Robert Nguyen",
        email: "robert.nguyen@dentwise.com",
        phone: "+1 (555) 303-4050",
        speciality: "Oral Surgery",
        bio: "Board-certified oral surgeon experienced in wisdom teeth removal, implants, and jaw corrections.",
        gender: Gender.MALE,
        isActive: true,
    },
    {
        name: "Dr. Emily Brooks",
        email: "emily.brooks@dentwise.com",
        phone: "+1 (555) 404-5060",
        speciality: "Cosmetic Dentistry",
        bio: "Expert in teeth whitening, veneers, and smile makeovers to help patients look and feel their best.",
        gender: Gender.FEMALE,
        isActive: true,
    },
    {
        name: "Dr. William Harris",
        email: "william.harris@dentwise.com",
        phone: "+1 (555) 505-6070",
        speciality: "Periodontics",
        bio: "Dedicated to gum health and treating periodontal disease with modern, minimally invasive techniques.",
        gender: Gender.MALE,
        isActive: true,
    },
    {
        name: "Dr. Priya Sharma",
        email: "priya.sharma@dentwise.com",
        phone: "+1 (555) 606-7080",
        speciality: "Pediatric Dentistry",
        bio: "Gentle and caring pediatric dentist helping children build lifelong healthy dental habits.",
        gender: Gender.FEMALE,
        isActive: true,
    },
    {
        name: "Dr. Suryakanta Sahu",
        email: "suryakanta.sahu@dentwise.com",
        phone: "+91 (999) 777-8888",
        speciality: "Oral Surgery",
        bio: "Experienced oral surgeon from Odisha, specializing in wisdom teeth removal, dental implants, and complex extractions.",
        gender: Gender.MALE,
        isActive: true,
    },
];

async function main() {
    console.log("🌱 Seeding doctors...");

    for (const doc of doctors) {
        await prisma.doctor.upsert({
            where: { email: doc.email },
            update: {},
            create: {
                ...doc,
                imageUrl: generateAvatar(doc.name, doc.gender),
            },
        });
        console.log(`  ✅ ${doc.name} — ${doc.speciality}`);
    }

    console.log("\n🎉 Seeding complete! 6 doctors added.");
}

main()
    .catch((e) => {
        console.error("❌ Seed failed:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
