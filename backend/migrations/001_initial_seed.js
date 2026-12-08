const mongoose = require('mongoose');
const Competition = require('../models/Competition');
const Program = require('../models/Program');
const Team = require('../models/Team');
const Gallery = require('../models/Gallery');
const Pathway = require('../models/Pathway');
const Stat = require('../models/Stat');
const Slide = require('../models/Slide');
const SeedMeta = require('../models/SeedMeta');
const DEFAULT_PATHWAY_STEPS = require('../data/defaultPathway');
const DEFAULT_STATS = require('../data/defaultStats');
const DEFAULT_SLIDES = require('../data/defaultSlides');
const DEFAULT_PROGRAMS = require('../data/defaultPrograms');
const DEFAULT_TEAMS = require('../data/defaultTeams');
const DEFAULT_GALLERY = require('../data/defaultGallery');
require('dotenv').config();

// Sample data
const competitions = [
  {
    name: 'Browser Test Competition',
    description: 'Browser test',
    category: 'Robotics',
    eligibility: 'Age 10-18',
    order: 1
  },
  {
    name: 'School Robotics Championships',
    description: 'Competition preparation pathway for students and teams.',
    category: 'Robotics',
    eligibility: 'Age 12-18',
    order: 2
  },
  {
    name: 'IRC League',
    description: 'Competition preparation pathway for students and teams.',
    category: 'Robotics',
    eligibility: 'Age 14-20',
    order: 3
  },
  {
    name: 'Smart India Hackathon – Hardware Edition',
    description: 'Competition preparation pathway for students and teams.',
    category: 'Robotics',
    eligibility: 'College students',
    order: 4
  },
  {
    name: 'ABU Robocon India',
    description: 'Competition preparation pathway for students and teams.',
    category: 'Robotics',
    eligibility: 'Engineering students',
    order: 5
  },
  {
    name: 'e-Yantra Robotics Competition',
    description: 'Competition preparation pathway for students and teams.',
    category: 'Robotics',
    eligibility: 'College students',
    order: 6
  },
  {
    name: 'IIT Techfest Robotics Competition',
    description: 'Competition preparation pathway for students and teams.',
    category: 'Robotics',
    eligibility: 'College students',
    order: 7
  },
  {
    name: 'Anvesh Bharat',
    description: 'Competition preparation pathway for students and teams.',
    category: 'Robotics',
    eligibility: 'Age 15-22',
    order: 8
  }
];

const programs = [
  {
    name: 'Drone Competition Preparation',
    description: 'Structured preparation from foundations to competition readiness.',
    category: 'Drone Competition',
    duration: '12 weeks',
    order: 1
  },
  {
    name: 'Innovation Challenge Preparation',
    description: 'Structured preparation from foundations to competition readiness.',
    category: 'Innovation Challenge',
    duration: '10 weeks',
    order: 2
  },
  {
    name: 'Coding Competition Preparation',
    description: 'Structured preparation from foundations to competition readiness.',
    category: 'Coding Competition',
    duration: '8 weeks',
    order: 3
  },
  {
    name: 'STEM Competition Preparation',
    description: 'Structured preparation from foundations to competition readiness.',
    category: 'STEM Competition',
    duration: '12 weeks',
    order: 4
  },
  {
    name: 'AI Competition Preparation',
    description: 'Structured preparation from foundations to competition readiness.',
    category: 'AI Competition',
    duration: '16 weeks',
    order: 5
  },
  {
    name: 'Robotics Competition Preparation',
    description: 'Structured preparation from foundations to competition readiness.',
    category: 'Robotics Competition',
    duration: '20 weeks',
    order: 6
  }
];

const teams = [
  {
    name: 'Team VhyuAstra Jr.',
    description: 'Student-led robotics team within the Global Robotics Academy ecosystem.',
    category: 'Junior',
    achievements: ['Regional Winner 2023'],
    members: [
      { name: 'Student 1', role: 'Team Lead' },
      { name: 'Student 2', role: 'Programmer' }
    ],
    order: 1
  },
  {
    name: 'Team Fortrans',
    description: 'Student-led robotics team within the Global Robotics Academy ecosystem.',
    category: 'Senior',
    achievements: ['National Qualifier 2023'],
    members: [
      { name: 'Student 3', role: 'Team Lead' },
      { name: 'Student 4', role: 'Engineer' }
    ],
    order: 2
  },
  {
    name: 'Team Kalki Robotics',
    description: 'Student-led robotics team within the Global Robotics Academy ecosystem.',
    category: 'College',
    achievements: ['Innovation Award 2023'],
    members: [
      { name: 'Student 5', role: 'Team Lead' },
      { name: 'Student 6', role: 'Designer' }
    ],
    order: 3
  },
  {
    name: 'VhyuAstra Robotics',
    description: 'Student-led robotics team within the Global Robotics Academy ecosystem.',
    category: 'Senior',
    achievements: ['International Participant 2023'],
    members: [
      { name: 'Student 7', role: 'Team Lead' },
      { name: 'Student 8', role: 'Strategist' }
    ],
    order: 4
  }
];

const galleryItems = [
  {
    title: 'Robotics Arena',
    description: 'Admin-managed gallery content will appear here.',
    category: 'Training',
    type: 'image',
    order: 1
  },
  {
    title: 'Team Work',
    description: 'Admin-managed gallery content will appear here.',
    category: 'Team Activities',
    type: 'image',
    order: 2
  },
  {
    title: 'Test / Optimize',
    description: 'Admin-managed gallery content will appear here.',
    category: 'Robot Testing',
    type: 'image',
    order: 3
  }
];

async function up() {
  try {
    console.log('Running migration: 001_initial_seed');
    
    // Check if data already exists
    const competitionCount = await Competition.countDocuments();
    if (competitionCount > 0) {
      console.log('Data already exists, skipping seed');
      return;
    }

    // Insert sample data
    await Competition.insertMany(competitions);
    console.log('Inserted competitions');

    await Program.insertMany(DEFAULT_PROGRAMS);
    console.log('Inserted programs');

    await Team.insertMany(DEFAULT_TEAMS);
    console.log('Inserted teams');

    await SeedMeta.updateOne(
      { key: 'teams' },
      { $set: { key: 'teams', initializedAt: new Date() } },
      { upsert: true }
    );

    await Gallery.insertMany(DEFAULT_GALLERY);
    console.log('Inserted gallery items');

    await SeedMeta.updateOne(
      { key: 'gallery_v4_real_photos' },
      { $set: { key: 'gallery_v4_real_photos', initializedAt: new Date() } },
      { upsert: true }
    );

    await Pathway.insertMany(DEFAULT_PATHWAY_STEPS);
    console.log('Inserted pathway boxes');

    await Stat.insertMany(DEFAULT_STATS);
    console.log('Inserted stat boxes');

    await Slide.insertMany(DEFAULT_SLIDES);
    console.log('Inserted slideshow slides');

    console.log('Migration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  }
}

async function down() {
  try {
    console.log('Rolling back migration: 001_initial_seed');
    
    await Competition.deleteMany({});
    await Program.deleteMany({});
    await Team.deleteMany({});
    await Gallery.deleteMany({});
    await Pathway.deleteMany({});
    await Stat.deleteMany({});
    await Slide.deleteMany({});
    
    console.log('Rollback completed successfully!');
  } catch (error) {
    console.error('Rollback failed:', error);
    throw error;
  }
}

module.exports = { up, down };