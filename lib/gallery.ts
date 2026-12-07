// Gallery media lives in /public/gallery. Videos are 720p H.264 with faststart; images are WebP.
// Source links are intentionally not stored: everything plays and opens on this site only.

export type GalleryReel = {
  id: string;
  client: string;
  title: string;
  caption: string;
  date: string;
  src: string;
  poster: string;
  duration: number;
};

export type GalleryImage = { src: string; width: number; height: number };

export type GalleryPost = {
  id: string;
  client: string;
  title: string;
  caption: string;
  date: string;
  images: GalleryImage[];
};

export const galleryReels: GalleryReel[] = [
  {
    "id": "electric-scooter",
    "client": "Vision Organisation",
    "title": "Electric Scooter Launch",
    "caption": "Festive launch reel built to pull walk-ins to the showroom.",
    "date": "2026-12-01",
    "src": "/gallery/reels/electric-scooter.mp4",
    "poster": "/gallery/reels/electric-scooter.webp",
    "duration": 43
  },
  {
    "id": "DfD1N2wMlQ4",
    "client": "The Look Book",
    "title": "Where Luxury Meets Aesthetics",
    "caption": "A thoughtfully designed space where elegance, sophistication, and beauty come together.",
    "date": "2026-10-29",
    "src": "/gallery/reels/DfD1N2wMlQ4.mp4",
    "poster": "/gallery/reels/DfD1N2wMlQ4.webp",
    "duration": 43
  },
  {
    "id": "DgkdoCZqpsW",
    "client": "MyClinic Software",
    "title": "From paperwork to smarter patient management!",
    "caption": "Keep patient records, medical history & diagnosis organized with MyClinic.",
    "date": "2026-12-05",
    "src": "/gallery/reels/DgkdoCZqpsW.mp4",
    "poster": "/gallery/reels/DgkdoCZqpsW.webp",
    "duration": 31
  },
  {
    "id": "business-creator",
    "client": "Vision Organisation",
    "title": "Business Creator Reel",
    "caption": "Talking-head creator edit with kinetic typography and fast pacing.",
    "date": "2026-12-01",
    "src": "/gallery/reels/business-creator.mp4",
    "poster": "/gallery/reels/business-creator.webp",
    "duration": 25
  },
  {
    "id": "Df9v2YoMFD0",
    "client": "The Look Book",
    "title": "A clean haircut and a perfectly groomed beard can redefine your entire look.",
    "caption": "Fresh style, sharp finish! Visit The Look Book Salon, Mehsana.",
    "date": "2026-11-20",
    "src": "/gallery/reels/Df9v2YoMFD0.mp4",
    "poster": "/gallery/reels/Df9v2YoMFD0.webp",
    "duration": 19
  },
  {
    "id": "DgP3hTuIg0M",
    "client": "MyClinic Software",
    "title": "Still managing patient records with piles of paperwork?",
    "caption": "Switch to MyClinic for smarter clinic management, digital records and easy appointment scheduling.",
    "date": "2026-11-27",
    "src": "/gallery/reels/DgP3hTuIg0M.mp4",
    "poster": "/gallery/reels/DgP3hTuIg0M.webp",
    "duration": 36
  },
  {
    "id": "DfdlGNesMEB",
    "client": "The Look Book",
    "title": "Celebrate the festival of lights with beauty, happiness, and new beginnings!",
    "caption": "Wishing everyone a sparkling and prosperous Diwali from The Look Book Salon.",
    "date": "2026-11-08",
    "src": "/gallery/reels/DfdlGNesMEB.mp4",
    "poster": "/gallery/reels/DfdlGNesMEB.webp",
    "duration": 30
  },
  {
    "id": "DcYemCzObzZ",
    "client": "MyClinic Software",
    "title": "When experienced medical professionals recommend a solution, it speaks for itself.",
    "caption": "Senior Dr. Ashish Mehta shares his experience with our Clinic Management Software and explains how it can help medical practitioners manage their clinic operations more efficiently.",
    "date": "2026-08-23",
    "src": "/gallery/reels/DcYemCzObzZ.mp4",
    "poster": "/gallery/reels/DcYemCzObzZ.webp",
    "duration": 124
  }
];

export const galleryPosts: GalleryPost[] = [
  {
    "id": "DgkTjNdM9Vf",
    "client": "The Look Book",
    "title": "Your beauty, hair & nail care destination!",
    "caption": "Experience it all under one roof at The Look Book Salon, Mehsana.",
    "date": "2026-12-05",
    "images": [
      {
        "src": "/gallery/posts/DgkTjNdM9Vf.webp",
        "width": 1080,
        "height": 1350
      }
    ]
  },
  {
    "id": "Dgh51PxM0Cu",
    "client": "The Look Book",
    "title": "Let your nails make the statement!",
    "caption": "Explore beautiful nail art designs at The Look Book Salon.",
    "date": "2026-12-04",
    "images": [
      {
        "src": "/gallery/posts/Dgh51PxM0Cu.webp",
        "width": 1080,
        "height": 1350
      }
    ]
  },
  {
    "id": "gir-cow-ghee",
    "client": "Vision Organisation",
    "title": "Pure Gir Cow Ghee",
    "caption": "Traditional bilona ghee campaign creative.",
    "date": "2026-11-30",
    "images": [
      {
        "src": "/gallery/posts/gir-cow-ghee.webp",
        "width": 1080,
        "height": 1350
      }
    ]
  },
  {
    "id": "DgXnp2io9x1",
    "client": "MyClinic Software",
    "title": "Your clinic, now smarter and more organized!",
    "caption": "Manage patients, appointments, billing and digital records effortlessly with MyClinic.",
    "date": "2026-11-30",
    "images": [
      {
        "src": "/gallery/posts/DgXnp2io9x1.webp",
        "width": 1080,
        "height": 1350
      }
    ]
  },
  {
    "id": "DgSZ0FNvaZh",
    "client": "The Look Book",
    "title": "5 Days, 5 Steps to Healthier Hair",
    "caption": "From cleansing to nourishing, give your hair the care it deserves. Your hair glow-up starts here!",
    "date": "2026-11-28",
    "images": [
      {
        "src": "/gallery/posts/DgSZ0FNvaZh.webp",
        "width": 1080,
        "height": 1350
      }
    ]
  },
  {
    "id": "DgGE0thzFof",
    "client": "MyClinic Software",
    "title": "Spend less time on paperwork, more time caring for patients",
    "caption": "Simplify daily clinic operations with MyClinic – manage records, appointments, billing and reports in one place.",
    "date": "2026-11-24",
    "images": [
      {
        "src": "/gallery/posts/DgGE0thzFof.webp",
        "width": 1080,
        "height": 1350
      }
    ]
  },
  {
    "id": "DflTfVoDcwp",
    "client": "The Look Book",
    "title": "Celebrate Love. Celebrate Beauty.",
    "caption": "Make this Bhai Dooj special with a little self-care and beauty at The Look Book Salon.",
    "date": "2026-11-11",
    "images": [
      {
        "src": "/gallery/posts/DflTfVoDcwp.webp",
        "width": 1080,
        "height": 1350
      }
    ]
  },
  {
    "id": "DfdlIVjCOE2",
    "client": "MyClinic Software",
    "title": "Happy Diwali from MyClinic!",
    "caption": "May this Diwali bring happiness, prosperity, and success. Let MyClinic brighten your clinic with smarter management and better patient care.",
    "date": "2026-11-08",
    "images": [
      {
        "src": "/gallery/posts/DfdlIVjCOE2.webp",
        "width": 1080,
        "height": 1350
      }
    ]
  },
  {
    "id": "DfYbhJbgty1",
    "client": "The Look Book",
    "title": "शुभ धनतेरस — Happy Dhanteras",
    "caption": "May this Dhanteras bring beauty, happiness, and prosperity into your life. Celebrate beauty with The Look Book Salon.",
    "date": "2026-11-06",
    "images": [
      {
        "src": "/gallery/posts/DfYbhJbgty1.webp",
        "width": 1080,
        "height": 1350
      }
    ]
  },
  {
    "id": "DfKPshpNmEq",
    "client": "The Look Book",
    "title": "Your Look, Our Passion.",
    "caption": "Discover your signature style with The Look Book Salon, Mahesana - your destination for premium hair, skin, and beauty care.",
    "date": "2026-10-31",
    "images": [
      {
        "src": "/gallery/posts/DfKPshpNmEq.webp",
        "width": 1080,
        "height": 1350
      }
    ]
  },
  {
    "id": "DfH52exBbMa",
    "client": "The Look Book",
    "title": "Style That Commands Attention",
    "caption": "Inspired by the bold aura of Jailer 2, where attitude speaks louder than words and style makes its own statement. This is not just about the look.",
    "date": "2026-10-30",
    "images": [
      {
        "src": "/gallery/posts/DfH52exBbMa.webp",
        "width": 1080,
        "height": 1350
      }
    ]
  },
  {
    "id": "DfCLgHtERs4",
    "client": "The Look Book",
    "title": "More than a salon. An experience of luxury, beauty, and self-care.",
    "caption": "Welcome to The Look Book – your destination for premium hair styling, beauty treatments, nail care, and a complete self-care experience.",
    "date": "2026-10-28",
    "images": [
      {
        "src": "/gallery/posts/DfCLgHtERs4_1.webp",
        "width": 1080,
        "height": 1350
      },
      {
        "src": "/gallery/posts/DfCLgHtERs4_2.webp",
        "width": 1080,
        "height": 1350
      },
      {
        "src": "/gallery/posts/DfCLgHtERs4_3.webp",
        "width": 1080,
        "height": 1350
      }
    ]
  }
];
