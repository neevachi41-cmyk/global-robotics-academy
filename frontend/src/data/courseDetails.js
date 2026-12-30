const buildStandardEducation = (focusArea, futureTech) => ({
  studentGains: [
    'Practical exposure alongside theoretical concepts',
    `Early development of ${focusArea} and problem-solving skills`,
    'Industry-aligned, project-based learning experiences',
    'Confidence building and presenting real technology from a young age',
  ],
  programEnables: [
    'Strengthen foundational STEM & applied engineering skills',
    `Introduce ${focusArea} in a structured, age-appropriate format`,
    'Provide guided hands-on experience with curated kits or tools',
    `Prepare students for future technologies such as ${futureTech}`,
  ],
});

export const ONLINE_COURSES = [
  {
    slug: 'arduino-master-class',
    section: 'Online Courses',
    kind: 'arduino',
    icon: 'fa-solid fa-microchip',
    badge: 'Online',
    variant: 'online',
    title: 'Arduino Master Class',
    tagline: 'Bridging Classroom Learning with Industry Practice.',
    description: 'Build real circuits and program microcontrollers from first blink to full projects.',
    age: '11+',
    duration: '1 Week',
    price: '₹1,999',
    priceNote: 'Live sessions & certificate',
    highlights: ['20+ Projects', 'Practical Kit', '4-Step Learning', 'Certified Program'],
    overview: [
      'The Arduino Master Class is a structured, hands-on embedded systems program designed to introduce school students to electronics, programming, and applied engineering in a practical and age-appropriate manner.',
      'This program is developed to bridge the gap between theoretical STEM education and real-world technological applications, aligning with NEP 2020, skill-based education goals, and modern STEM lab requirements.',
      'The workshop focuses on learning by doing, encouraging analytical thinking, innovation, and teamwork among students while maintaining academic discipline and safety standards.',
    ],
    ...buildStandardEducation('embedded systems & electronics', 'Robotics, IoT, and Automation'),
    phases: [
      {
        number: 'Phase 1',
        title: 'Conceptual Foundations',
        subtitle: 'Building Scientific Understanding: Strengthening core science fundamentals required for electronics and embedded systems.',
        topics: [
          'Basic atomic structure and movement of electrons',
          'Concept of electric charge and energy flow',
          'Voltage, current, resistance, and potential difference',
          'Relationship between these concepts through simple examples',
          'Identification and purpose of basic electronic components',
        ],
        outcome: 'Students develop a strong scientific foundation through activity-based understanding rather than memorization.',
      },
      {
        number: 'Phase 2',
        title: 'Introduction to Embedded Intelligence',
        subtitle: 'Understanding Microcontrollers: Exploring embedded intelligence and how electronic systems are controlled.',
        topics: [
          'What a microcontroller is and how it differs from a computer',
          'Role of microcontrollers in everyday devices',
          'Introduction to Arduino Uno as a learning platform',
          'Understanding board layout, pins, and power connections',
          'Digital and analog pin functionality & safe handling practices',
        ],
        outcome: 'Students understand how modern devices work, aligning education with technological advancement.',
      },
      {
        number: 'Phase 3',
        title: 'Circuit Design & Programming Basics',
        subtitle: 'Integrating Hardware and Software: Combining electronics and programming through hands-on activities.',
        topics: [
          'Digital and analog input/output concepts',
          'Interfacing sensors such as IR, LDR, ultrasonic, and soil moisture',
          'Using push buttons, LEDs, buzzers, and OLED displays',
          'Writing, uploading, and modifying Arduino programs',
          'Understanding program logic, flow, and basic debugging',
        ],
        outcome: 'Students gain measurable skills and confidence in applying knowledge practically.',
      },
      {
        number: 'Phase 4',
        title: 'Applied Systems & Mini Projects',
        subtitle: 'From Concepts to Applications: Building real-world inspired automation and sensor systems.',
        topics: [
          'Automation-based applications',
          'Sensor-driven decision systems',
          'Alert and indication systems',
          'Display-based information systems',
          'Servo-controlled mechanical actions',
        ],
        outcome: 'Students learn to apply classroom knowledge to solve practical problems.',
      },
      {
        number: 'Phase 5',
        title: 'Group Innovation & Presentation',
        subtitle: 'Assessment Through Application: Culmination phase focusing on creativity, teamwork, and communication.',
        topics: [
          'Form small working groups and identify a real-world problem',
          'Design a solution using available components',
          'Build, test, and refine a working prototype',
          'Prepare and deliver a structured presentation',
        ],
        outcome: 'Students develop holistic competencies required for higher education and future careers.',
      },
    ],
    implementation: {
      totalDuration: '1 Week (Approx. 20 Hours)',
      format: 'Live Online / Modular Sessions',
      batchSize: 'Mentored Small Batches',
      mode: 'Online with Practical Kit Support',
    },
    toolkit: [
      { sr: 1, name: 'Arduino UNO R3 SMD Development Board', qty: 1 },
      { sr: 2, name: 'Arduino UNO R3 Programming Cable', qty: 1 },
      { sr: 3, name: 'Infrared Sensor Module', qty: 2 },
      { sr: 4, name: 'LM393 Photosensitive Light Dependent Resistor', qty: 2 },
      { sr: 5, name: 'HC-SR04 Ultrasonic Sensor', qty: 1 },
      { sr: 6, name: 'Grove Water Sensor', qty: 1 },
      { sr: 7, name: 'SG90 Micro Digital Servo Motor 9G', qty: 1 },
      { sr: 8, name: '0.96 Inch OLED Display Module', qty: 1 },
      { sr: 9, name: '5V Active Electromagnetic Buzzer', qty: 1 },
      { sr: 10, name: 'Electronic LEDs Pack', qty: 5 },
      { sr: 11, name: 'Assorted Resistor Box', qty: 1 },
      { sr: 12, name: 'Push Button Switch 4-PIN', qty: 3 },
      { sr: 13, name: 'Jumper Wires Combo MM MF FF', qty: 1 },
      { sr: 14, name: 'TH-B400 Breadboard 400 Points', qty: 1 },
      { sr: 15, name: 'Regulated 5V 1A Power Supply', qty: 1 },
    ],
    addonKits: [
      {
        name: 'Complete Arduino Learning Kit',
        price: '₹1,499',
        description: 'Official STEMSAGE Complete Arduino Learning Kit with Arduino UNO R3, sensors, servo, OLED display, breadboard, jumper wires, and power supply.',
        image: '/kit-arduino.webp',
      },
    ],
  },
  {
    slug: 'iot-master-class',
    section: 'Online Courses',
    kind: 'iot',
    icon: 'fa-solid fa-wifi',
    badge: 'Online',
    variant: 'online',
    title: 'IoT Master Class',
    tagline: 'Connect Sensors, Devices & Smart Automation to the Cloud.',
    description: 'Connect sensors and devices to the internet and build smart, connected projects.',
    age: '14+',
    duration: '2 weeks',
    price: '₹2,999',
    priceNote: 'Live sessions & certificate',
    highlights: ['Smart Home Projects', 'Wi-Fi & Cloud', 'Live Telemetry', 'Certified Program'],
    overview: [
      'The IoT Master Class introduces students to the Internet of Things by connecting physical sensors and actuators to cloud dashboards and mobile interfaces.',
      'Aligned with modern NEP 2020 skill goals, students learn how smart homes, environmental monitors, and connected industrial devices communicate securely over Wi-Fi and HTTP/MQTT.',
      'Every session combines circuit wiring, firmware logic, and live data visualization so learners build working connected prototypes from scratch.',
    ],
    ...buildStandardEducation('connected IoT systems', 'Smart Cities, Cloud Automation, and Edge AI'),
    phases: [
      {
        number: 'Phase 1',
        title: 'Connected Hardware Foundations',
        subtitle: 'Understanding Wi-Fi microcontrollers, power safety, and digital/analog sensing.',
        topics: ['Introduction to ESP8266 / ESP32 architecture', 'Pinouts, voltage levels, and breadboard wiring', 'Reading digital & analog sensors'],
        outcome: 'Students build confidence wiring Wi-Fi-enabled embedded controllers safely.',
      },
      {
        number: 'Phase 2',
        title: 'Networking & Communication Protocols',
        subtitle: 'How devices talk to routers, servers, and mobile apps.',
        topics: ['Wi-Fi station & access point modes', 'HTTP requests, APIs, and JSON payloads', 'Introduction to MQTT publish/subscribe'],
        outcome: 'Students understand how real-world smart devices exchange data reliably.',
      },
      {
        number: 'Phase 3',
        title: 'Cloud Dashboards & Remote Control',
        subtitle: 'Visualizing sensor telemetry and triggering actuators remotely.',
        topics: ['Streaming temperature & humidity to cloud widgets', 'Building mobile-friendly toggle controls', 'Threshold-based alerts & notifications'],
        outcome: 'Students bridge physical hardware with live cloud software interfaces.',
      },
      {
        number: 'Phase 4',
        title: 'Smart Automation Mini Projects',
        subtitle: 'Building practical connected systems for home and campus.',
        topics: ['Smart room lighting & relay control', 'Automated plant watering monitor', 'Live air/environment monitoring node'],
        outcome: 'Students apply IoT architecture to solve everyday monitoring challenges.',
      },
      {
        number: 'Phase 5',
        title: 'Capstone Showcase & Demo',
        subtitle: 'Testing, refining, and presenting a full end-to-end connected solution.',
        topics: ['System reliability & debugging', 'Designing a live dashboard demo', 'Final project presentation to mentors'],
        outcome: 'Students demonstrate full-stack IoT engineering and presentation skills.',
      },
    ],
    implementation: {
      totalDuration: '2 Weeks',
      format: 'Live Online Interactive Labs',
      batchSize: 'Mentored Small Batches',
      mode: 'Online with Hardware Kit',
    },
    addonKits: [
      {
        name: 'Embedded System & IoT Starter Kit',
        price: '₹1,999',
        description: 'Complete IoT starter kit with Wi-Fi development board, environment sensors, relay module, breadboard, and wiring accessories for building connected smart projects.',
        image: '/kit-iot.webp',
      },
    ],
    toolkit: [
      { sr: 1, name: 'ESP8266 / ESP32 Wi-Fi Development Board', qty: 1 },
      { sr: 2, name: 'DHT11 Temperature & Humidity Sensor', qty: 1 },
      { sr: 3, name: '1-Channel 5V Relay Module', qty: 1 },
      { sr: 4, name: 'Soil Moisture & LDR Sensor Set', qty: 1 },
      { sr: 5, name: '400-Point Breadboard & Jumper Wires', qty: 1 },
      { sr: 6, name: 'Micro USB Data & Power Cable', qty: 1 },
    ],
  },
  {
    slug: 'game-development-workshop',
    section: 'Online Courses',
    kind: 'gamedev',
    icon: 'fa-solid fa-gamepad',
    badge: 'Online',
    variant: 'online',
    title: 'Game Development Workshop',
    tagline: 'Design, Code & Publish Your Own Playable Games.',
    description: 'Design, code and publish your own playable games.',
    age: '10+',
    duration: '2 weeks',
    price: '₹2,999',
    priceNote: 'Live sessions & certificate',
    highlights: ['Playable 2D Games', 'Game Physics & Logic', 'Level Design', 'Certified Program'],
    overview: [
      'The Game Development Workshop transforms students from players into creators by teaching the complete workflow of designing, coding, testing, and publishing interactive games.',
      'Students learn core computer science concepts—loops, conditionals, collision detection, state machines, and scoring systems—inside an engaging visual and code-driven environment.',
      'By the end of the workshop, every student ships a polished, playable game they can share with friends and family.',
    ],
    ...buildStandardEducation('interactive software & game logic', 'Software Engineering, Simulation, and Interactive Media'),
    phases: [
      {
        number: 'Phase 1',
        title: 'Game Design Fundamentals',
        subtitle: 'Understanding mechanics, player loops, and visual storytelling.',
        topics: ['Core game loops & win/lose conditions', 'Designing characters, sprites, and backgrounds', 'Storyboarding levels for fun and challenge'],
        outcome: 'Students think like game designers before writing their first line of logic.',
      },
      {
        number: 'Phase 2',
        title: 'Player Controls & Motion Physics',
        subtitle: 'Bringing characters to life with responsive controls and gravity.',
        topics: ['Keyboard/mouse input handling', 'Velocity, jumping, gravity, and boundaries', 'Smooth frame-by-frame animation'],
        outcome: 'Students master coordinate geometry and real-time motion programming.',
      },
      {
        number: 'Phase 3',
        title: 'Collisions, Scoring & Audio',
        subtitle: 'Adding interactivity, enemies, collectibles, and sound effects.',
        topics: ['Hitbox & collision detection', 'Score counters, timers, and health bars', 'Adding sound effects and background music'],
        outcome: 'Students build complete gameplay feedback systems.',
      },
      {
        number: 'Phase 4',
        title: 'Multi-Level Design & Polish',
        subtitle: 'Creating progressive difficulty, menus, and power-ups.',
        topics: ['Start screens and game-over states', 'Progressive level obstacles', 'Playtesting and bug fixing'],
        outcome: 'Students learn iterative debugging and user-experience refinement.',
      },
      {
        number: 'Phase 5',
        title: 'Publishing & Playtest Showcase',
        subtitle: 'Sharing playable builds and presenting design decisions.',
        topics: ['Packaging and publishing the game', 'Live peer playtesting session', 'Presenting game mechanics to mentors'],
        outcome: 'Students graduate with a published portfolio project.',
      },
    ],
    implementation: {
      totalDuration: '2 Weeks',
      format: 'Live Online Studio Sessions',
      batchSize: 'Mentored Small Batches',
      mode: 'Online (Laptop/Desktop Required)',
    },
    toolkit: [
      { sr: 1, name: '2D Game Engine & Visual Code Editor', qty: 1 },
      { sr: 2, name: 'Curated Sprite & Tileset Asset Pack', qty: 1 },
      { sr: 3, name: 'Game Audio & SFX Library', qty: 1 },
      { sr: 4, name: 'Interactive Level Design Templates', qty: 3 },
    ],
  },
  {
    slug: 'scratch-programming-workshop',
    section: 'Online Courses',
    kind: 'scratch',
    icon: 'fa-solid fa-cubes',
    badge: 'Online',
    variant: 'online',
    title: 'Scratch Programming Workshop',
    tagline: 'Visual Block Coding That Builds Real Computational Thinking.',
    description: 'Block-based coding that makes programming logic fun for young learners.',
    age: '8+',
    duration: '1 Week',
    price: '₹1,999',
    priceNote: 'Live sessions & certificate',
    highlights: ['Block-Based Logic', 'Animations & Stories', 'Mini Games', 'Certified Program'],
    overview: [
      'The Scratch Programming Workshop introduces young learners to programming logic without syntax barriers, using colorful drag-and-drop blocks to build interactive stories, animations, and games.',
      'Students build strong logical foundations—events, loops, variables, and conditionals—while expressing their creativity through characters, music, and art.',
      'Ideal as a first step into coding, robotics, and STEM problem solving.',
    ],
    ...buildStandardEducation('computational thinking & block coding', 'Python, Robotics Logic, and App Development'),
    phases: [
      {
        number: 'Phase 1',
        title: 'Exploring the Scratch Stage',
        subtitle: 'Getting comfortable with sprites, backdrops, and motion blocks.',
        topics: ['Navigating the Scratch workspace', 'Coordinate grid (X/Y) movement', 'Sequencing motion and looks blocks'],
        outcome: 'Students build immediate confidence creating digital animations.',
      },
      {
        number: 'Phase 2',
        title: 'Events, Loops & Storytelling',
        subtitle: 'Making characters talk, react, and animate smoothly.',
        topics: ['Event triggers (clicks, key presses)', 'Repeat and forever loops', 'Creating an interactive animated story'],
        outcome: 'Students understand how event-driven programs execute.',
      },
      {
        number: 'Phase 3',
        title: 'Conditionals & Sensing',
        subtitle: 'Teaching programs to make smart decisions.',
        topics: ['If-else decision blocks', 'Touching color & sprite sensing', 'Sound effects and costume switching'],
        outcome: 'Students apply logical branching to interactive scenarios.',
      },
      {
        number: 'Phase 4',
        title: 'Variables & Mini-Game Creation',
        subtitle: 'Tracking scores, timers, and building a playable arcade game.',
        topics: ['Creating score and timer variables', 'Spawning clones & obstacles', 'Testing and fixing logic bugs'],
        outcome: 'Students build their own playable game from scratch.',
      },
      {
        number: 'Phase 5',
        title: 'Show & Tell Presentation',
        subtitle: 'Sharing projects with peers and parents.',
        topics: ['Polishing game visuals', 'Explaining how code blocks work', 'Live project demo'],
        outcome: 'Students build communication confidence alongside coding fluency.',
      },
    ],
    implementation: {
      totalDuration: '1 Week',
      format: 'Live Online Guided Sessions',
      batchSize: 'Age-Grouped Small Batches',
      mode: 'Online (Browser-Based)',
    },
    toolkit: [
      { sr: 1, name: 'Scratch 3.0 Online / Offline Workspace', qty: 1 },
      { sr: 2, name: 'Custom Sprite & Backdrop Starter Kit', qty: 1 },
      { sr: 3, name: 'Guided Activity Workbook (Digital)', qty: 1 },
    ],
  },
  {
    slug: 'aiml-workshop',
    section: 'Online Courses',
    kind: 'aiml',
    icon: 'fa-solid fa-microchip',
    badge: 'Online',
    variant: 'online',
    title: 'AIML Workshop',
    tagline: 'Hands-On Introduction to Artificial Intelligence & Machine Learning.',
    description: 'Hands-on introduction to Artificial Intelligence and Machine Learning.',
    age: '10+',
    duration: '1 Week',
    price: '₹1,999',
    priceNote: 'Live sessions & certificate',
    highlights: ['Image & Pose Models', 'Data Training', 'AI Ethics', 'Certified Program'],
    overview: [
      'The AIML Workshop demystifies Artificial Intelligence and Machine Learning for school students through hands-on experiments with image, sound, and pose recognition.',
      'Instead of abstract math, students train their own ML models, test accuracy with real datasets, and connect predictions to interactive applications.',
      'Students also explore responsible AI, bias awareness, and how AI powers modern robotics and everyday technology.',
    ],
    ...buildStandardEducation('AI & Machine Learning concepts', 'Computer Vision, Autonomous Robotics, and Data Science'),
    phases: [
      {
        number: 'Phase 1',
        title: 'What Is Artificial Intelligence?',
        subtitle: 'Understanding rule-based programs vs. learning systems.',
        topics: ['How AI differs from traditional coding', 'Everyday AI applications around us', 'Understanding training data and labels'],
        outcome: 'Students grasp core AI concepts intuitively.',
      },
      {
        number: 'Phase 2',
        title: 'Training Image & Object Models',
        subtitle: 'Teaching a computer to recognize objects and gestures.',
        topics: ['Collecting balanced image samples', 'Training and testing classification models', 'Understanding confidence scores'],
        outcome: 'Students experience how data quality affects model accuracy.',
      },
      {
        number: 'Phase 3',
        title: 'Audio & Pose Recognition',
        subtitle: 'Building interactive models with voice commands and body poses.',
        topics: ['Training sound/keyword classifiers', 'Pose detection experiments', 'Handling noisy real-world inputs'],
        outcome: 'Students explore multi-modal machine learning inputs.',
      },
      {
        number: 'Phase 4',
        title: 'Connecting AI to Real Projects',
        subtitle: 'Using model predictions inside interactive apps and logic.',
        topics: ['Triggering actions from AI predictions', 'Building a smart sorter or gesture game', 'Testing edge cases & bias'],
        outcome: 'Students integrate trained models into working software.',
      },
      {
        number: 'Phase 5',
        title: 'AI Innovation Demo',
        subtitle: 'Presenting an original AI-powered mini project.',
        topics: ['Documenting dataset & accuracy', 'Live model demonstration', 'Peer & mentor feedback'],
        outcome: 'Students articulate AI workflows clearly and responsibly.',
      },
    ],
    implementation: {
      totalDuration: '1 Week',
      format: 'Live Online Hands-On Lab',
      batchSize: 'Mentored Small Batches',
      mode: 'Online (Webcam Laptop Recommended)',
    },
    toolkit: [
      { sr: 1, name: 'Visual ML Model Training Platform', qty: 1 },
      { sr: 2, name: 'Sample Image & Audio Datasets', qty: 3 },
      { sr: 3, name: 'AI-to-App Integration Starter Templates', qty: 2 },
    ],
  },
  {
    slug: 'space-learning-workshop',
    section: 'Online Courses',
    kind: 'space',
    icon: 'fa-solid fa-rocket',
    badge: 'Online',
    variant: 'online',
    title: 'Space Learning Workshop',
    tagline: 'Explore Rockets, Satellites & Space Science Through Builds.',
    description: 'Explore rockets, satellites and space science through activities and builds.',
    age: '10+',
    duration: '1 Week',
    price: '₹1,999',
    priceNote: 'Live sessions & certificate',
    highlights: ['Rocketry Basics', 'Satellite Models', 'Orbital Mechanics', 'Certified Program'],
    overview: [
      'The Space Learning Workshop takes students on an exciting engineering journey through rocketry, satellites, rovers, and planetary exploration.',
      'Combining physics, aerospace concepts, and hands-on model building, students discover how real space missions launch, navigate, and collect data.',
      'Designed to spark lifelong curiosity in aerospace engineering, astronomy, and space robotics.',
    ],
    ...buildStandardEducation('aerospace & space engineering', 'Space Robotics, Satellite Systems, and Aerospace STEM'),
    phases: [
      {
        number: 'Phase 1',
        title: 'Journey Beyond Earth',
        subtitle: 'Atmosphere layers, gravity, and how rockets escape Earth.',
        topics: ['Newton’s laws in rocket propulsion', 'Anatomy of a launch vehicle', 'Center of mass & aerodynamic stability'],
        outcome: 'Students connect physics principles directly to spaceflight.',
      },
      {
        number: 'Phase 2',
        title: 'Orbits & Satellite Systems',
        subtitle: 'How satellites stay in orbit and power themselves.',
        topics: ['LEO, MEO, and geostationary orbits', 'Solar panels, payloads, and communication', 'Designing a mini satellite model'],
        outcome: 'Students understand how space infrastructure supports daily life on Earth.',
      },
      {
        number: 'Phase 3',
        title: 'Planetary Rovers & Exploration',
        subtitle: 'Engineering machines that survive distant worlds.',
        topics: ['Rover suspension & wheel challenges', 'Sensors used on Mars/Moon missions', 'Autonomous navigation delays in space'],
        outcome: 'Students appreciate the intersection of robotics and space exploration.',
      },
      {
        number: 'Phase 4',
        title: 'Mission Simulation & Build',
        subtitle: 'Designing a complete mission profile and craft.',
        topics: ['Selecting launch, orbit, and landing goals', 'Building and testing a rocket/lander activity', 'Calculating payload trade-offs'],
        outcome: 'Students practice systems-level mission engineering.',
      },
      {
        number: 'Phase 5',
        title: 'Space Mission Briefing',
        subtitle: 'Presenting mission designs to peers and mentors.',
        topics: ['Mission slide deck & model showcase', 'Explaining engineering choices', 'Q&A with instructors'],
        outcome: 'Students communicate complex scientific ideas with confidence.',
      },
    ],
    implementation: {
      totalDuration: '1 Week',
      format: 'Live Online Interactive Activities',
      batchSize: 'Mentored Small Batches',
      mode: 'Online',
    },
    toolkit: [
      { sr: 1, name: 'DIY Paper/Model Rocket & Fin Templates', qty: 1 },
      { sr: 2, name: 'Orbital & Trajectory Interactive Simulator', qty: 1 },
      { sr: 3, name: 'Mission Design Blueprint Workbook', qty: 1 },
    ],
  },
  {
    slug: 'arduino-master-class-advanced',
    section: 'Online Courses',
    kind: 'arduino-adv',
    icon: 'fa-solid fa-gear',
    badge: 'Online · Advanced',
    variant: 'advanced',
    title: 'Arduino Master Class (Advanced)',
    tagline: 'Advanced Sensors, Communication Protocols & Embedded Systems.',
    description: 'Go beyond the basics: advanced sensors, communication protocols and complete embedded projects.',
    age: '18+',
    duration: '30+ hrs',
    price: '₹4,999',
    priceNote: '30+ hrs live engineering + certificate',
    highlights: ['I2C / SPI / UART', 'Interrupts & Timers', 'Full Embedded Build', 'Certified Program'],
    overview: [
      'Arduino Master Class (Advanced) is an intensive 30+ hour engineering program built for college students and advanced makers ready to move beyond beginner sketches into production-grade embedded design.',
      'Participants dive deep into hardware communication buses (UART, I2C, SPI), interrupts, timers, PWM motor drivers, and modular C/C++ firmware architecture.',
      'By completion, learners design, debug, and document complete multi-sensor embedded systems ready for robotics competitions and industry portfolios.',
    ],
    ...buildStandardEducation('advanced embedded firmware', 'Industrial Automation, Robotics Controllers, and Edge Hardware'),
    phases: [
      {
        number: 'Phase 1',
        title: 'Embedded Architecture & Memory',
        subtitle: 'Deep dive into AVR registers, clock cycles, and power management.',
        topics: ['Microcontroller memory map & GPIO registers', 'Non-blocking code with millis() vs delay()', 'Power regulation and driver isolation'],
        outcome: 'Learners write clean, deterministic, non-blocking embedded code.',
      },
      {
        number: 'Phase 2',
        title: 'Hardware Communication Buses',
        subtitle: 'Interfacing multi-device modules via UART, I2C, and SPI.',
        topics: ['Serial UART packet parsing', 'I2C addressing with OLEDs & IMUs', 'High-speed SPI peripherals & SD logging'],
        outcome: 'Learners reliably network multiple sensors and displays on shared buses.',
      },
      {
        number: 'Phase 3',
        title: 'Interrupts, Timers & Motor Control',
        subtitle: 'Precision timing and closed-loop actuator driving.',
        topics: ['External hardware & pin-change interrupts', 'Reading rotary encoders accurately', 'H-bridge motor drivers and PWM tuning'],
        outcome: 'Learners achieve real-time responsiveness for robotics and automation.',
      },
      {
        number: 'Phase 4',
        title: 'Modular Firmware & Diagnostics',
        subtitle: 'Structuring multi-file C++ drivers and troubleshooting hardware.',
        topics: ['Writing reusable sensor libraries', 'State machines for complex workflows', 'Debugging signal noise and brownouts'],
        outcome: 'Learners adopt industry-standard firmware engineering practices.',
      },
      {
        number: 'Phase 5',
        title: 'Capstone Embedded System',
        subtitle: 'End-to-end build, stress testing, and technical review.',
        topics: ['System integration & enclosure planning', 'Performance benchmarking', 'Technical documentation & live demo'],
        outcome: 'Learners graduate with a portfolio-ready embedded engineering project.',
      },
    ],
    implementation: {
      totalDuration: '30+ Hours',
      format: 'Live Online Technical Labs',
      batchSize: 'Focused Engineering Cohort',
      mode: 'Online (Prior Basics Recommended)',
    },
    toolkit: [
      { sr: 1, name: 'Arduino UNO / Mega Development Board', qty: 1 },
      { sr: 2, name: 'MPU6050 6-Axis IMU (I2C) & OLED Module', qty: 1 },
      { sr: 3, name: 'L298N / TB6612FNG Dual Motor Driver', qty: 1 },
      { sr: 4, name: 'DC Geared Motors with Encoders', qty: 2 },
      { sr: 5, name: 'SD Card SPI Module & Breadboard Kit', qty: 1 },
    ],
    addonKits: [
      {
        name: 'Complete Arduino Learning Kit',
        price: '₹2,499',
        description: 'Complete Arduino embedded hardware kit with microcontroller board, sensors, motor drivers, display module, and wiring accessories.',
        image: '/kit-arduino.webp',
      },
    ],
  },
  {
    slug: 'iot-master-class-advanced',
    section: 'Online Courses',
    kind: 'iot-adv',
    icon: 'fa-solid fa-wifi',
    badge: 'Online · Advanced',
    variant: 'advanced',
    title: 'IoT Master Class (Advanced)',
    tagline: 'Cloud-Connected Systems, Real-Time Telemetry & Remote Control.',
    description: 'Build cloud-connected systems with dashboards, remote control and real-time data.',
    age: '18+',
    duration: '30+ hrs',
    price: '₹4,999',
    priceNote: '30+ hrs live engineering + certificate',
    highlights: ['MQTT & REST APIs', 'Real-Time Dashboards', 'OTA Updates', 'Certified Program'],
    overview: [
      'IoT Master Class (Advanced) trains engineering students and developers to architect scalable, cloud-connected hardware systems with real-time telemetry and remote actuation.',
      'Covering ESP32 multitasking, MQTT brokers, RESTful webhooks, database logging, and custom web dashboards, the 30+ hour curriculum mirrors real industry IoT deployments.',
      'Learners leave with a complete, deployed cloud-to-device project demonstrating full-stack IoT mastery.',
    ],
    ...buildStandardEducation('cloud-connected IoT architecture', 'Industrial IoT, Smart Telemetry, and Cloud Robotics'),
    phases: [
      {
        number: 'Phase 1',
        title: 'ESP32 Architecture & FreeRTOS',
        subtitle: 'Dual-core networking and non-blocking sensor tasks.',
        topics: ['ESP32 peripherals, ADC calibration & deep sleep', 'FreeRTOS tasks and queues for sensor/network separation', 'Secure credential storage'],
        outcome: 'Learners build resilient embedded nodes that never freeze during Wi-Fi drops.',
      },
      {
        number: 'Phase 2',
        title: 'MQTT Brokers & Real-Time Messaging',
        subtitle: 'Low-latency publish/subscribe architectures.',
        topics: ['Topic hierarchy & QoS levels', 'Connecting ESP32 to cloud MQTT brokers', 'JSON serialization & retained messages'],
        outcome: 'Learners implement industry-standard real-time telemetry pipelines.',
      },
      {
        number: 'Phase 3',
        title: 'Cloud Storage & Web Dashboards',
        subtitle: 'Building live charts, logs, and remote command panels.',
        topics: ['Time-series data logging & REST APIs', 'Real-time dashboard UI & status indicators', 'Bi-directional device control'],
        outcome: 'Learners connect hardware directly to custom web dashboards.',
      },
      {
        number: 'Phase 4',
        title: 'OTA Updates & Edge Reliability',
        subtitle: 'Keeping deployed IoT devices healthy in the field.',
        topics: ['Over-the-Air (OTA) firmware updates', 'Watchdog timers & reconnect recovery', 'Basic TLS & API key security'],
        outcome: 'Learners engineer field-ready connected systems.',
      },
      {
        number: 'Phase 5',
        title: 'Full-Stack IoT Capstone',
        subtitle: 'Deploying and demonstrating an end-to-end connected solution.',
        topics: ['Multi-node telemetry testing', 'Latency & uptime review', 'Live architecture presentation'],
        outcome: 'Learners complete a production-style IoT portfolio build.',
      },
    ],
    implementation: {
      totalDuration: '30+ Hours',
      format: 'Live Online Engineering Labs',
      batchSize: 'Focused Engineering Cohort',
      mode: 'Online',
    },
    addonKits: [
      {
        name: 'Embedded System & IoT Starter Kit',
        price: '₹2,999',
        description: 'Advanced IoT hardware kit with ESP32 Wi-Fi + BLE board, multi-sensor pack, optocoupler relay module, and cloud dashboard sandbox access.',
        image: '/kit-iot.webp',
      },
    ],
    toolkit: [
      { sr: 1, name: 'ESP32 DevKit V1 Wi-Fi + BLE Board', qty: 1 },
      { sr: 2, name: 'BME280 / Ultrasonic / Current Sensor Pack', qty: 1 },
      { sr: 3, name: '2-Channel Optocoupler Relay Module', qty: 1 },
      { sr: 4, name: 'Cloud MQTT Broker & Dashboard Sandbox', qty: 1 },
    ],
  },
  {
    slug: 'autonomous-robotics-master-class',
    section: 'Online Courses',
    kind: 'autonomous',
    icon: 'fa-solid fa-robot',
    badge: 'Online · Advanced',
    variant: 'advanced',
    title: 'Autonomous Robotics Master Class',
    tagline: 'Sense, Decide & Navigate — From Sensors to Path Planning.',
    description: 'Design robots that sense, decide and navigate on their own, from sensors to path planning.',
    age: '18+',
    duration: '30+ hrs',
    price: '₹4,999',
    priceNote: '30+ hrs live engineering + certificate',
    highlights: ['PID & Odometry', 'Obstacle Avoidance', 'Path Planning', 'Certified Program'],
    overview: [
      'The Autonomous Robotics Master Class equips advanced students with the algorithms and control architectures behind self-navigating mobile robots.',
      'Across 30+ hours, participants implement sensor fusion, wheel odometry, PID motion control, state-machine navigation, and grid-based path planning.',
      'Designed specifically for college robotics teams, competition engineers, and aspiring autonomy developers.',
    ],
    ...buildStandardEducation('autonomous navigation & control', 'AMR Fleet Systems, ROS, and Self-Driving Tech'),
    phases: [
      {
        number: 'Phase 1',
        title: 'Mobile Robot Kinematics',
        subtitle: 'Differential drive math, encoders, and wheel odometry.',
        topics: ['Differential drive velocity & turn equations', 'Reading quadrature encoders accurately', 'Estimating pose (X, Y, heading)'],
        outcome: 'Learners model and track robot movement mathematically.',
      },
      {
        number: 'Phase 2',
        title: 'Closed-Loop PID Control',
        subtitle: 'Making robots drive straight, turn accurately, and follow targets.',
        topics: ['Proportional, Integral, Derivative control', 'Tuning motor speed and heading PID loops', 'Eliminating drift and overshoot'],
        outcome: 'Learners replace jerky open-loop driving with smooth precision control.',
      },
      {
        number: 'Phase 3',
        title: 'Perception & Sensor Fusion',
        subtitle: 'Combining IMU, ultrasonic/ToF, and line/array sensors.',
        topics: ['Filtering noisy distance & IMU data', 'Multi-zone obstacle detection', 'Wall-following & gap detection'],
        outcome: 'Learners build reliable environmental awareness.',
      },
      {
        number: 'Phase 4',
        title: 'Path Planning & Maze Algorithms',
        subtitle: 'Decision-making from reactive avoidance to planned routes.',
        topics: ['Grid mapping & flood-fill / BFS basics', 'Waypoint navigation & recovery behaviors', 'State machines for autonomous tasks'],
        outcome: 'Learners program robots that plan and adapt autonomously.',
      },
      {
        number: 'Phase 5',
        title: 'Autonomous Arena Simulation & Test',
        subtitle: 'Validating navigation performance against timed challenges.',
        topics: ['Benchmarking lap time & accuracy', 'Failure-mode debugging', 'Technical architecture presentation'],
        outcome: 'Learners graduate ready for national & international autonomous leagues.',
      },
    ],
    implementation: {
      totalDuration: '30+ Hours',
      format: 'Live Online + Simulation / Hardware',
      batchSize: 'Focused Engineering Cohort',
      mode: 'Online',
    },
    toolkit: [
      { sr: 1, name: '2WD Differential Drive Chassis + Encoders', qty: 1 },
      { sr: 2, name: 'Microcontroller + Dual Motor Driver', qty: 1 },
      { sr: 3, name: 'Ultrasonic / ToF + 6-Axis IMU Sensors', qty: 1 },
      { sr: 4, name: 'Path Planning Simulation Environment', qty: 1 },
    ],
  },
];

export const OFFLINE_WORKSHOPS = [
  {
    slug: 'roborace-pick-and-place-workshop',
    section: 'Offline Competitive Robotics Workshops',
    kind: 'roborace',
    icon: 'fa-solid fa-car-side',
    badge: 'Offline',
    variant: 'offline',
    title: 'RoboRace & Pick and Place Workshop',
    tagline: 'Build Fast Race Bots & Precision Gripper Robots for Arena Challenges.',
    description: 'Build fast, controllable race robots and gripper bots for pick-and-place challenges.',
    age: '8+',
    duration: '12+ hrs',
    price: '₹2,499',
    priceNote: 'Per student • Kits & arena access',
    highlights: ['Chassis & Drivetrain', 'Gripper Mechanism', 'Arena Time Trials', 'Certified Program'],
    overview: [
      'The RoboRace & Pick and Place Workshop is an action-packed, hands-on offline training program where students build high-speed wired/wireless robots and mechanical gripper arms.',
      'Participants learn mechanical balance, motor torque vs. speed selection, grip geometry, and precision driving on obstacle-filled race tracks.',
      'Every workshop culminates in timed arena runs where students test their builds under real competition rules.',
    ],
    ...buildStandardEducation('mechanical robotics & precision driving', 'Competition Robotics, Mechatronics, and Industrial Grippers'),
    phases: [
      {
        number: 'Phase 1',
        title: 'Chassis & Drivetrain Mechanics',
        subtitle: 'Designing a stable, fast 4WD or 2WD competition base.',
        topics: ['Motor RPM vs. torque trade-offs', 'Wheel grip, ground clearance & weight balance', 'Assembling a rugged robot chassis'],
        outcome: 'Students understand how mechanical design governs speed and stability.',
      },
      {
        number: 'Phase 2',
        title: 'Control Wiring & Power Systems',
        subtitle: 'Safe wiring of switches, batteries, and motor controllers.',
        topics: ['DPDT / wireless control wiring basics', 'Battery safety & voltage management', 'Testing forward, reverse, and pivot turns'],
        outcome: 'Students wire and troubleshoot drivetrains independently.',
      },
      {
        number: 'Phase 3',
        title: 'Gripper & Pick-and-Place Mechanisms',
        subtitle: 'Engineering arms and claws that grab, lift, and place reliably.',
        topics: ['Servo & geared gripper linkages', 'Friction pads and jaw alignment', 'Balancing payload weight during motion'],
        outcome: 'Students master practical manipulator mechanics.',
      },
      {
        number: 'Phase 4',
        title: 'Obstacle Track Practice',
        subtitle: 'Navigating ramps, bumps, gravel, and precision drop zones.',
        topics: ['Tuning cornering & braking control', 'Fast pick-and-place cycle strategy', 'Field repairs between heats'],
        outcome: 'Students develop competition driving reflexes and repair discipline.',
      },
      {
        number: 'Phase 5',
        title: 'Timed Arena Championship',
        subtitle: 'Competing head-to-head on an official RoboRace & Pick-and-Place track.',
        topics: ['Pre-match technical inspection', 'Timed qualification & final runs', 'Certificate & performance review'],
        outcome: 'Students experience real competition pressure and teamwork.',
      },
    ],
    implementation: {
      totalDuration: '12+ Hours',
      format: 'Hands-On Offline Arena Workshop',
      batchSize: 'Team-Based Batches',
      mode: 'On-Campus / GRA Lab',
    },
    toolkit: [
      { sr: 1, name: 'High-Torque BO / Johnson Geared Motors', qty: 4 },
      { sr: 2, name: 'Competition Chassis Plate & Grip Wheels', qty: 1 },
      { sr: 3, name: 'Mechanical Gripper Arm + Servo/Motor', qty: 1 },
      { sr: 4, name: 'Controller Box & Li-ion Battery Pack', qty: 1 },
    ],
  },
  {
    slug: 'robosoccer-robosumo-workshop',
    section: 'Offline Competitive Robotics Workshops',
    kind: 'robosoccer',
    icon: 'fa-solid fa-futbol',
    badge: 'Offline',
    variant: 'offline',
    title: 'RoboSoccer & RoboSumo Workshop',
    tagline: 'Engineer High-Torque Bots That Push, Defend & Score.',
    description: 'Design robots that push, defend and score on real competition arenas.',
    age: '10+',
    duration: '12+ hrs',
    price: '₹2,499',
    priceNote: 'Per student • Kits & arena access',
    highlights: ['High-Torque Drive', 'Wedge & Dribbler', 'Arena Matches', 'Certified Program'],
    overview: [
      'The RoboSoccer & RoboSumo Workshop focuses on high-traction, high-torque robot engineering designed for head-to-head arena matches.',
      'Students learn center-of-gravity optimization, front wedge/scoop geometry, defensive bumpers, and agile ball control.',
      'Through structured practice matches, teams refine both hardware durability and match strategy.',
    ],
    ...buildStandardEducation('high-torque robotics & arena strategy', 'Competitive Mechatronics and Tactical Robotics'),
    phases: [
      {
        number: 'Phase 1',
        title: 'Torque, Traction & Center of Gravity',
        subtitle: 'Building robots that win pushing duels and resist tipping.',
        topics: ['Low center-of-gravity chassis layout', 'High-friction tires & gear ratios', 'Weight distribution for sumo/soccer'],
        outcome: 'Students apply physics directly to competitive advantage.',
      },
      {
        number: 'Phase 2',
        title: 'Wedges, Scoops & Ball Handlers',
        subtitle: 'Designing front attachments for scoring and ring-outs.',
        topics: ['Angled sumo wedges for lifting opponents', 'Soccer ball guides & kicker ideas', 'Reinforced bumper mounting'],
        outcome: 'Students fabricate mission-specific front mechanisms.',
      },
      {
        number: 'Phase 3',
        title: 'Agile Control & Power Wiring',
        subtitle: 'Fast turning response and high-current motor wiring.',
        topics: ['Wiring high-current motor drivers', 'Responsive steering & quick-reverse', 'Protecting electronics from impacts'],
        outcome: 'Students build tough, match-ready robot electronics.',
      },
      {
        number: 'Phase 4',
        title: 'Match Tactics & Team Coordination',
        subtitle: 'Developing offensive plays and defensive stances.',
        topics: ['1v1 Sumo ring tactics', '2v2 RoboSoccer passing & defense', 'Quick pit-stop repairs'],
        outcome: 'Students learn strategic thinking under time limits.',
      },
      {
        number: 'Phase 5',
        title: 'Knockout Arena Tournament',
        subtitle: 'Live RoboSoccer & RoboSumo league matches.',
        topics: ['Weight & dimension compliance check', 'League & knockout rounds', 'Awards & mentor debrief'],
        outcome: 'Students test their engineering in real competitive play.',
      },
    ],
    implementation: {
      totalDuration: '12+ Hours',
      format: 'Hands-On Offline Arena Workshop',
      batchSize: 'Team-Based Batches',
      mode: 'On-Campus / GRA Arena',
    },
    toolkit: [
      { sr: 1, name: 'High-Torque DC Geared Motors', qty: 4 },
      { sr: 2, name: 'Heavy-Duty Chassis + Sumo Wedge Plate', qty: 1 },
      { sr: 3, name: 'High-Grip Rubber Wheels', qty: 4 },
      { sr: 4, name: 'Controller & Rechargeable Battery Pack', qty: 1 },
    ],
  },
  {
    slug: 'line-follower-maze-solver-workshop',
    section: 'Offline Competitive Robotics Workshops',
    kind: 'linefollower',
    icon: 'fa-solid fa-route',
    badge: 'Offline',
    variant: 'offline',
    title: 'Line Follower & Maze Solver Workshop',
    tagline: 'Program Autonomous Sensor Robots to Track Lines & Solve Mazes.',
    description: 'Program autonomous robots with sensors to follow lines and solve mazes.',
    age: '14+',
    duration: '12+ hrs',
    price: '₹2,499',
    priceNote: 'Per student • Kits & arena access',
    highlights: ['IR Sensor Array', 'PID Tuning', 'Maze Logic', 'Certified Program'],
    overview: [
      'The Line Follower & Maze Solver Workshop teaches students how to build and program fully autonomous robots capable of high-speed line tracking and intersection-based maze solving.',
      'Participants calibrate multi-channel IR sensor arrays, tune proportional/derivative (PD/PID) steering loops, and implement left-hand/shortest-path maze algorithms.',
      'Ideal preparation for national competitions like Technoxian, WRO, and college tech-fests.',
    ],
    ...buildStandardEducation('autonomous sensing & PID control', 'Autonomous Mobile Robots and Competition AI'),
    phases: [
      {
        number: 'Phase 1',
        title: 'Autonomous Hardware & Sensor Arrays',
        subtitle: 'Mounting and calibrating IR arrays for crisp line detection.',
        topics: ['How IR reflectance sensors detect black/white lines', 'Optimal sensor height & spacing', 'Reading multi-sensor arrays on Arduino'],
        outcome: 'Students achieve clean, reliable track sensing across lighting conditions.',
      },
      {
        number: 'Phase 2',
        title: 'Bang-Bang vs. Proportional Control',
        subtitle: 'Moving from wobbly turns to smooth high-speed line following.',
        topics: ['Weighted sensor error calculation', 'Implementing Proportional & Derivative (PD) loops', 'Handling sharp 90° turns and curves'],
        outcome: 'Students understand feedback control loops through real track speed.',
      },
      {
        number: 'Phase 3',
        title: 'Intersection & Dead-End Detection',
        subtitle: 'Teaching the robot to recognize T-junctions, crosses, and goals.',
        topics: ['Detecting line breaks and intersections', 'Executing calibrated 90° and 180° turns', 'Handling sensor edge cases'],
        outcome: 'Students build robust decision logic for complex tracks.',
      },
      {
        number: 'Phase 4',
        title: 'Maze Solving & Path Optimization',
        subtitle: 'Storing turns and optimizing the shortest path on run 2.',
        topics: ['Left-hand-on-the-wall exploration', 'Path string simplification (L, R, S, B)', 'High-speed second-run replay'],
        outcome: 'Students implement real algorithmic problem solving on physical hardware.',
      },
      {
        number: 'Phase 5',
        title: 'Timed Autonomous Track Challenge',
        subtitle: 'Testing speed and accuracy on unseen competition mazes.',
        topics: ['Final PID & threshold tuning', 'Autonomous arena time trials', 'Performance analysis'],
        outcome: 'Students graduate competition-ready for autonomous leagues.',
      },
    ],
    implementation: {
      totalDuration: '12+ Hours',
      format: 'Offline Lab + Official Track',
      batchSize: 'Team-Based Batches',
      mode: 'On-Campus / GRA Lab',
    },
    toolkit: [
      { sr: 1, name: '5/8-Channel IR Line Sensor Array', qty: 1 },
      { sr: 2, name: 'Arduino Nano / Uno + Motor Driver', qty: 1 },
      { sr: 3, name: 'Fast N20 Micro Metal Geared Motors', qty: 2 },
      { sr: 4, name: 'Lightweight Acrylic / PCB Chassis + LiPo', qty: 1 },
    ],
  },
  {
    slug: 'robo-wars-workshop',
    section: 'Offline Competitive Robotics Workshops',
    kind: 'robowars',
    icon: 'fa-solid fa-shield-halved',
    badge: 'Offline',
    variant: 'offline',
    title: 'Robo Wars Workshop',
    tagline: 'Engineer Strong, Safe Combat Robots for Battle Arenas.',
    description: 'Engineer strong, safe combat robots for battle competitions.',
    age: '14+',
    duration: '12+ hrs',
    price: '₹2,499',
    priceNote: 'Per student • Kits & arena access',
    highlights: ['Armor & Frame', 'Weapon Safety', 'High-Power Drive', 'Certified Program'],
    overview: [
      'The Robo Wars Workshop introduces students to the engineering discipline behind combat robotics—structural armor, high-current motor driving, weapon mechanics, and strict arena safety protocols.',
      'Participants learn how to select chassis materials, protect internal electronics from shock, and design effective wedges or active mechanisms within weight limits.',
      'All testing and showcase bouts are conducted inside enclosed safety arenas under strict mentor supervision.',
    ],
    ...buildStandardEducation('structural & combat mechatronics', 'Heavy Mechatronics, Defense Robotics, and Mechanical Design'),
    phases: [
      {
        number: 'Phase 1',
        title: 'Combat Frame & Armor Engineering',
        subtitle: 'Materials, weight classes, and impact-resistant structures.',
        topics: ['Weight-class rules & safety standards', 'Comparing aluminum, polycarbonate & steel', 'Shock-mounting internal electronics'],
        outcome: 'Students design frames that absorb hits without failing.',
      },
      {
        number: 'Phase 2',
        title: 'High-Current Drive & Power Safety',
        subtitle: 'Selecting ESCs, batteries, and fail-safe kill switches.',
        topics: ['Sizing motors and ESCs for peak load', 'Mandatory master kill-switch wiring', 'LiPo battery handling & fuse protection'],
        outcome: 'Students build high-power systems with strict safety compliance.',
      },
      {
        number: 'Phase 3',
        title: 'Weapon & Wedge Mechanics',
        subtitle: 'Understanding lifters, wedges, and kinetic mechanisms safely.',
        topics: ['Mechanical advantage in lifters & wedges', 'Shaft locking, bearings & fasteners', 'Weapon lock-out safety pins'],
        outcome: 'Students engineer reliable, rule-compliant combat mechanisms.',
      },
      {
        number: 'Phase 4',
        title: 'Arena Testing & Pit Repairs',
        subtitle: 'Stress-testing drives and practicing rapid turnaround repairs.',
        topics: ['Pre-fight safety inspection checklist', 'Driving maneuvers & angle control', '5-minute pit repair drills'],
        outcome: 'Students learn teamwork and engineering resilience under pressure.',
      },
      {
        number: 'Phase 5',
        title: 'Supervised Showcase Bouts',
        subtitle: 'Controlled arena matches inside a safety enclosure.',
        topics: ['Safety briefing & tech check', 'Timed exhibition matches', 'Post-match teardown & review'],
        outcome: 'Students experience authentic combat robotics safely.',
      },
    ],
    implementation: {
      totalDuration: '12+ Hours',
      format: 'Offline Enclosed Arena Workshop',
      batchSize: 'Team-Based Batches',
      mode: 'On-Campus / GRA Arena',
    },
    toolkit: [
      { sr: 1, name: 'Heavy-Duty Combat Chassis & Armor Kit', qty: 1 },
      { sr: 2, name: 'High-Torque Drive Motors & Wheels', qty: 2 },
      { sr: 3, name: 'High-Current ESC / Driver + Kill Switch', qty: 1 },
      { sr: 4, name: '2.4GHz Transmitter & Safety Enclosure Access', qty: 1 },
    ],
  },
  {
    slug: 'drone-workshop',
    section: 'Offline Competitive Robotics Workshops',
    kind: 'drone',
    icon: 'fa-solid fa-plane-up',
    badge: 'Offline',
    variant: 'offline',
    title: 'Drone Workshop',
    tagline: 'Assemble, Calibrate & Fly Your Own Quadcopter.',
    description: 'Assemble, calibrate and fly your own drone.',
    age: '14+',
    duration: '12+ hrs',
    price: '₹2,499',
    priceNote: 'Per student • Kits & flight zone',
    highlights: ['Quadcopter Build', 'Flight Controller', 'PID & Calibration', 'Certified Program'],
    overview: [
      'The Drone Workshop gives students complete hands-on experience building, configuring, calibrating, and flying a multi-rotor drone.',
      'Students learn aerodynamics, thrust-to-weight ratios, brushless motor/ESC pairing, flight controller IMU calibration, and safe indoor/outdoor flight skills.',
      'Every participant practices pre-flight checklists, hovering control, and precision obstacle navigation.',
    ],
    ...buildStandardEducation('aerodynamics & UAV systems', 'Autonomous Drones, Aerial Mapping, and UAV Racing'),
    phases: [
      {
        number: 'Phase 1',
        title: 'Aerodynamics & Quadcopter Anatomy',
        subtitle: 'How lift, yaw, pitch, roll, and counter-rotating props work.',
        topics: ['4-rotor torque cancellation (CW/CCW)', 'Thrust-to-weight ratio & battery C-ratings', 'Frame assembly & vibration damping'],
        outcome: 'Students understand the flight physics behind multi-rotor aircraft.',
      },
      {
        number: 'Phase 2',
        title: 'Propulsion & Power Distribution',
        subtitle: 'Assembling brushless motors, ESCs, and power boards safely.',
        topics: ['Motor & propeller orientation checks', 'ESC wiring & solder/connector inspection', 'Receiver binding & fail-safe setup'],
        outcome: 'Students build clean, airworthy drone electronics.',
      },
      {
        number: 'Phase 3',
        title: 'Flight Controller & Calibration',
        subtitle: 'Configuring IMU sensors, flight modes, and arming safety.',
        topics: ['Accelerometer & gyro calibration', 'Mapping transmitter channels & arm switches', 'Angle vs. Acro flight modes'],
        outcome: 'Students master flight controller software configuration.',
      },
      {
        number: 'Phase 4',
        title: 'Simulator & Controlled Hover Training',
        subtitle: 'Building stick muscle memory safely before open flight.',
        topics: ['Throttle management & stable hovering', 'Orientation control (nose-in / tail-in)', 'Emergency disarm procedures'],
        outcome: 'Students fly smoothly and safely without crashes.',
      },
      {
        number: 'Phase 5',
        title: 'Precision Flight & Gate Challenge',
        subtitle: 'Completing hover, figure-8, and landing pad missions.',
        topics: ['Pre-flight safety inspection', 'Timed gate & target-landing flight', 'Flight debrief & certification'],
        outcome: 'Students graduate with hands-on UAV assembly and piloting skills.',
      },
    ],
    implementation: {
      totalDuration: '12+ Hours',
      format: 'Offline Flight Lab & Arena',
      batchSize: 'Mentored Small Batches',
      mode: 'On-Campus / GRA Flight Zone',
    },
    toolkit: [
      { sr: 1, name: 'Quadcopter Frame + 4x Brushless/Coreless Motors', qty: 1 },
      { sr: 2, name: 'Flight Controller Board + 4-in-1 ESC', qty: 1 },
      { sr: 3, name: 'CW & CCW Propeller Set + Guards', qty: 2 },
      { sr: 4, name: '2.4GHz Radio Transmitter + LiPo Battery', qty: 1 },
    ],
  },
  {
    slug: 'customised-robotics-workshop',
    section: 'Offline Competitive Robotics Workshops',
    kind: 'customised',
    icon: 'fa-solid fa-gears',
    badge: 'Offline',
    variant: 'offline',
    title: 'Customised Robotics Workshop',
    tagline: 'Tailored Curriculum, Kits & Execution for Your Campus or Event.',
    description: 'A workshop designed around your school, college or event’s needs.',
    age: 'Customised',
    duration: 'Customised',
    price: 'Custom Quote',
    priceNote: 'Tailored for schools, colleges & events',
    highlights: ['Custom Syllabus', 'Full Kits & Mentors', 'Flexible Duration', 'Certified Program'],
    overview: [
      'The Customised Robotics Workshop is built specifically around your institution’s academic calendar, student skill level, event theme, or tech-fest goals.',
      'Whether you need a 1-day intensive bootcamp, a 3-day college tech-fest workshop, or a semester-long school lab module, GRA provides the curriculum, hardware kits, mentors, and competition arenas.',
      'Ideal for schools, engineering colleges, science exhibitions, and community innovation events.',
    ],
    ...buildStandardEducation('tailored STEM & robotics skills', 'Robotics, IoT, Drones, AI, and Campus Competitions'),
    phases: [
      {
        number: 'Phase 1',
        title: 'Needs Assessment & Track Selection',
        subtitle: 'Aligning workshop goals with student age, branch, and schedule.',
        topics: ['Selecting track: Robotics, IoT, Drones, AI, or Combat', 'Defining target outcomes and batch size', 'Customizing kit complexity'],
        outcome: 'Institutions receive a syllabus built specifically for their students.',
      },
      {
        number: 'Phase 2',
        title: 'Kit & Infrastructure Readiness',
        subtitle: 'End-to-end hardware logistics and lab setup by GRA.',
        topics: ['Pre-tested student hardware kits', 'Arena or testing track delivery', 'Mentor team deployment'],
        outcome: 'Zero setup burden for host faculty and event organizers.',
      },
      {
        number: 'Phase 3',
        title: 'Hands-On Guided Build Sessions',
        subtitle: 'Interactive theory-to-build execution with live mentoring.',
        topics: ['Step-by-step hardware & coding modules', 'Live troubleshooting support', 'Team collaboration activities'],
        outcome: 'High student engagement and tangible working prototypes.',
      },
      {
        number: 'Phase 4',
        title: 'Testing, Iteration & Mini Challenge',
        subtitle: 'Putting builds to the test in a friendly campus challenge.',
        topics: ['Debugging and performance tuning', 'Mini arena or project evaluation', 'Peer learning'],
        outcome: 'Students experience real-world engineering iteration.',
      },
      {
        number: 'Phase 5',
        title: 'Showcase, Jury & Certification',
        subtitle: 'Closing showcase with certificates and institution report.',
        topics: ['Student prototype demos', 'Certificates of completion', 'Impact summary for host institution'],
        outcome: 'Memorable, high-impact STEM event for students and faculty.',
      },
    ],
    implementation: {
      totalDuration: 'Customised (1 Day to Multi-Week)',
      format: 'On-Campus / Tech-Fest / Lab Bootcamp',
      batchSize: 'Flexible (30 to 200+ Students)',
      mode: 'On-Campus Implementation',
    },
    toolkit: [
      { sr: 1, name: 'Track-Specific Student Hardware Kits', qty: 'Per Batch' },
      { sr: 2, name: 'GRA Lead & Assistant Mentors', qty: 'Included' },
      { sr: 3, name: 'Competition Arena / Testing Track', qty: 'Optional' },
      { sr: 4, name: 'Official Participation Certificates', qty: 'All Students' },
    ],
  },
];

export const SPECIAL_PROGRAMS = [
  {
    slug: 'society-residential-program',
    section: 'Society Residential Program',
    kind: 'arduino',
    icon: 'fa-solid fa-house',
    badge: 'In-Society',
    variant: 'offline',
    title: 'Society Residential Program',
    tagline: 'Robotics, right inside your housing society.',
    description: 'We bring a structured robotics lab directly to your residential society — regular hands-on sessions, mentors, and kits close to home.',
    age: '8+',
    duration: 'Monthly / Quarterly',
    price: 'Free Trial Available',
    priceNote: 'Book a free demo session in your society',
    highlights: ['Free Trial Session', 'In-Society Lab', 'Kits & Mentors Provided', 'Parent Showcase'],
    overview: [
      'The Society Residential Program brings Global Robotics Academy’s structured STEM & competitive robotics ecosystem directly into your housing society clubhouse or community hall.',
      'Students learn in age-grouped batches with all hardware kits, sensors, tools, and experienced GRA mentors provided on-site — eliminating travel time for parents while building real engineering skills.',
      'Each term culminates in a live society showcase event where students demonstrate working robots and projects to parents and neighbors.',
    ],
    ...buildStandardEducation('hands-on robotics & electronics', 'Competitive Robotics, IoT, and Engineering'),
    phases: [
      {
        number: 'Phase 1',
        title: 'Foundation & Kit Exploration',
        subtitle: 'Hands-On Discovery: Introducing electronics, mechanical assembly, and safe lab practices right in your society.',
        topics: [
          'Understanding sensors, motors, microcontrollers, and power systems',
          'Building initial guided circuits and mechanical bot frames',
          'Logical sequencing and problem-solving through mini challenges',
        ],
        outcome: 'Students gain comfort with real robotics hardware in a friendly neighborhood batch.',
      },
      {
        number: 'Phase 2',
        title: 'Logic, Coding & Sensor Integration',
        subtitle: 'Making Robots Think: Connecting code with physical movement and sensor feedback.',
        topics: [
          'Block-based or text programming tailored to age group',
          'Obstacle detection, line sensing, and automated responses',
          'Debugging hardware and software together as a team',
        ],
        outcome: 'Students build responsive robots capable of autonomous tasks.',
      },
      {
        number: 'Phase 3',
        title: 'Team Challenges & Mini Competitions',
        subtitle: 'Arena Readiness: Friendly inter-batch races, tasks, and engineering iterations.',
        topics: [
          'Time-trial robot racing and pick-and-place tasks',
          'Optimizing gear ratios, chassis balance, and sensor placement',
          'Collaborative teamwork and engineering documentation',
        ],
        outcome: 'Students experience healthy competition and iterative improvement.',
      },
      {
        number: 'Phase 4',
        title: 'Society Showcase & Next Pathway',
        subtitle: 'Presenting to Parents: Live demonstration of working robots and pathway to national events.',
        topics: [
          'Preparing project pitches and live robot demonstrations',
          'Showcasing builds in front of parents and society residents',
          'Guidance for national & international robotics competitions',
        ],
        outcome: 'Students graduate with confidence, a completed build, and a clear competitive pathway.',
      },
    ],
    implementation: {
      totalDuration: 'Weekly / Weekend Batches (Free Trial First)',
      format: 'In-Person at Housing Society Clubhouse',
      batchSize: 'Age-Grouped Small Batches (10–15 Students)',
      mode: 'On-Site with GRA Kits & Mentors',
    },
    toolkit: [
      { sr: 1, name: 'GRA Robotics & Electronics Kits (Provided in Session)', qty: 'Per Student' },
      { sr: 2, name: 'Dedicated GRA Lead & Assistant Mentors', qty: 'Included' },
      { sr: 3, name: 'Practice Tracks & Challenge Props', qty: 'Included' },
      { sr: 4, name: 'Parent Showcase & Completion Certificate', qty: 'Included' },
    ],
  },
  {
    slug: '1-on-1-robotics-guidance',
    section: '1:1 Robotics Guidance Classes',
    kind: 'iot',
    icon: 'fa-solid fa-user-group',
    badge: '1:1 Live',
    variant: 'online',
    title: '1:1 Robotics Guidance Classes',
    tagline: 'Personal mentoring, at your child’s pace.',
    description: 'One student. One dedicated mentor. A customised robotics and STEM curriculum built around your child’s goals — from fundamentals to competition prep.',
    age: '8+',
    duration: 'Flexible Schedule',
    price: 'Free Trial Available',
    priceNote: 'Book a free 1:1 trial class with a mentor',
    highlights: ['Free 1:1 Trial', 'Dedicated Mentor', 'Custom Pace', 'Competition Prep'],
    overview: [
      '1:1 Robotics Guidance Classes give your child undivided personal attention from an experienced GRA robotics mentor, online or offline.',
      'Whether your child is a complete beginner exploring Arduino, Scratch, Python, and electronics for the first time, or a young competitor preparing for national and international robotics tournaments, the roadmap is tailored 100% to their pace.',
      'Parents receive regular progress updates, milestone reviews, and a clear project portfolio.',
    ],
    ...buildStandardEducation('personalised robotics & coding', 'Competitive Robotics, Embedded Systems, and AI'),
    phases: [
      {
        number: 'Phase 1',
        title: 'Free Trial & Skill Assessment',
        subtitle: 'Personalised Baseline: Understanding your child’s curiosity, age level, and learning style.',
        topics: [
          'Interactive free trial session with a dedicated GRA mentor',
          'Evaluating comfort with logic, coding, and hardware concepts',
          'Designing a customised 1:1 learning roadmap & schedule',
        ],
        outcome: 'Parents and students get a clear, tailored plan before committing.',
      },
      {
        number: 'Phase 2',
        title: 'Core Foundations at Custom Pace',
        subtitle: 'Deep Conceptual Clarity: Mastering coding, electronics, and mechanical thinking without classroom rush.',
        topics: [
          'Microcontrollers (Arduino / ESP32), sensors, and actuators',
          'Coding fundamentals in Scratch, C++, or Python based on age',
          'Immediate 1:1 doubt resolution during live building',
        ],
        outcome: 'Students build strong independent problem-solving habits.',
      },
      {
        number: 'Phase 3',
        title: 'Custom Project & Prototype Building',
        subtitle: 'From Idea to Working Prototype: Designing real-world robotics and IoT builds.',
        topics: [
          'Selecting capstone projects aligned with the student’s interests',
          'Circuit design, coding logic, and iterative testing',
          'Documenting builds for school exhibitions or portfolios',
        ],
        outcome: 'Students complete original, working robotics projects.',
      },
      {
        number: 'Phase 4',
        title: 'Competition Prep & Showcase',
        subtitle: 'Arena & Olympiad Readiness: Preparing for national and international STEM competitions.',
        topics: [
          'Competition rulebook breakdown and strategy planning',
          'Robot optimization, speed/accuracy tuning, and mock trials',
          'Presentation coaching and parent progress review',
        ],
        outcome: 'Students are ready to represent themselves confidently on competitive stages.',
      },
    ],
    implementation: {
      totalDuration: 'Flexible Timings (Start with Free 1:1 Trial)',
      format: '1:1 Live Online or Offline Sessions',
      batchSize: '1 Student : 1 Dedicated Mentor',
      mode: 'Online / Offline Customised',
    },
    toolkit: [
      { sr: 1, name: 'Personalised Curriculum & Project Roadmap', qty: 1 },
      { sr: 2, name: '1:1 Dedicated GRA Robotics Mentor', qty: 'Included' },
      { sr: 3, name: 'Hardware Kit Guidance & Simulation Tools', qty: 'Included' },
      { sr: 4, name: 'Regular Parent Progress Reports & Certificate', qty: 'Included' },
    ],
    images: [
      { url: '/one-on-one-mentoring.webp', description: 'Personalized 1:1 robotics mentoring tailored to your child.' },
    ],
  },
];

export const LONG_TERM_PROGRAMS = [
  {
    slug: 'robotics-competition-preparation',
    section: 'Long-Term Competition Programs',
    kind: 'roborace',
    icon: 'fa-solid fa-robot',
    badge: 'Long-Term · Competition',
    variant: 'offline',
    title: 'Robotics Competition Preparation',
    tagline: 'Comprehensive Training for School & National Robotics Championships.',
    description: 'Comprehensive training for school and national robotics championships, covering mechanical design, electronics, programming, and competition strategy.',
    age: '10–18',
    duration: '6–12 months',
    price: 'Fee on request',
    priceNote: 'Institutional & long-term cohort fee schedule',
    highlights: ['Mechanical Design', 'Electronics & Circuits', 'Programming & Logic', 'Competition Strategy'],
    overview: [
      'A structured multi-month engineering track preparing school teams for national and international robotics arenas.',
      'Students master CAD-inspired chassis assembly, actuator selection, embedded control, and timed match reliability.',
    ],
    ...buildStandardEducation('competition robotics systems', 'WRO, Technoxian, and National Robotics Leagues'),
  },
  {
    slug: 'drone-competition-preparation',
    section: 'Long-Term Competition Programs',
    kind: 'drone',
    icon: 'fa-solid fa-helicopter',
    badge: 'Long-Term · Aerial',
    variant: 'offline',
    title: 'Drone Competition Preparation',
    tagline: 'Aerodynamics, Flight Control & Precision Aerial Missions.',
    description: 'Specialized program for drone racing, surveillance, and payload competitions, focusing on aerodynamics, flight control, and precision piloting.',
    age: '12–18',
    duration: '4–8 months',
    price: 'Fee on request',
    priceNote: 'Institutional & long-term cohort fee schedule',
    highlights: ['Aerodynamics', 'Flight Control Systems', 'Precision Piloting', 'Payload Missions'],
    overview: [
      'Trains student squads to assemble, calibrate, and pilot competition multi-rotors across obstacle courses and payload drops.',
      'Combines simulator stick training with safe field flight calibration and mission telemetry.',
    ],
    ...buildStandardEducation('drone aerodynamics and flight controllers', 'Aerial Robotics and Autonomous UAV Leagues'),
  },
  {
    slug: 'ai-and-coding-competition-preparation',
    section: 'Long-Term Competition Programs',
    kind: 'aiml',
    icon: 'fa-solid fa-laptop-code',
    badge: 'Long-Term · AI & Coding',
    variant: 'advanced',
    title: 'AI & Coding Competition Preparation',
    tagline: 'Algorithms, Computer Vision & Hackathon Engineering.',
    description: 'Training for hackathons, AI challenges, and coding competitions with emphasis on algorithms, machine learning, and software development.',
    age: '13–18',
    duration: '6–10 months',
    price: 'Fee on request',
    priceNote: 'Institutional & long-term cohort fee schedule',
    highlights: ['Algorithms & Data Structures', 'Machine Learning', 'Software Development', 'Hackathon Strategy'],
    overview: [
      'Builds algorithmic problem-solving, Python/C++ fluency, and applied AI workflows for national coding olympiads and hardware-software hackathons.',
    ],
    ...buildStandardEducation('applied algorithms and machine learning', 'AI Olympiads and National Innovation Hackathons'),
  },
  {
    slug: 'innovation-challenge-preparation',
    section: 'Long-Term Competition Programs',
    kind: 'iot',
    icon: 'fa-solid fa-lightbulb',
    badge: 'Long-Term · Innovation',
    variant: 'online',
    title: 'Innovation Challenge Preparation',
    tagline: 'Design Thinking, Rapid Prototyping & Jury Pitching.',
    description: 'Program focused on creative problem-solving, prototyping, and presentation skills for innovation and design thinking competitions.',
    age: '11–18',
    duration: '4–6 months',
    price: 'Fee on request',
    priceNote: 'Institutional & long-term cohort fee schedule',
    highlights: ['Design Thinking', 'Rapid Prototyping', 'Problem Solving', 'Jury Pitching'],
    overview: [
      'Guides student innovators from identifying real community problems to building functional IoT/sensor prototypes and defending their engineering decisions before competition juries.',
    ],
    ...buildStandardEducation('design thinking and IoT prototyping', 'ATL Marathon, IRIS, and WRO Future Innovators'),
  },
  {
    slug: 'advanced-robotics-and-automation',
    section: 'Long-Term Competition Programs',
    kind: 'autonomous',
    icon: 'fa-solid fa-gears',
    badge: 'Long-Term · Advanced',
    variant: 'advanced',
    title: 'Advanced Robotics & Automation',
    tagline: 'Autonomous Navigation, Computer Vision & Industrial Automation.',
    description: 'Advanced program for experienced students focusing on autonomous systems, computer vision, and industrial automation concepts.',
    age: '14–18',
    duration: '8–14 months',
    price: 'Fee on request',
    priceNote: 'Institutional & long-term cohort fee schedule',
    highlights: ['Computer Vision', 'Autonomous Systems', 'Industrial Automation', 'ROS Foundations'],
    overview: [
      'Prepares senior and college-bound builders for autonomous robotics tracks using vision sensors, PID navigation, and multi-actuator automation architectures.',
    ],
    ...buildStandardEducation('autonomous robotics and vision systems', 'Autonomous Mobile Robotics and Industrial Systems'),
  },
  {
    slug: 'competition-team-training',
    section: 'Long-Term Competition Programs',
    kind: 'robosoccer',
    icon: 'fa-solid fa-users',
    badge: 'Long-Term · Squad',
    variant: 'offline',
    title: 'Competition Team Training',
    tagline: 'Full Squad Formation, Role Definition & Arena Simulation.',
    description: 'Complete team development program for forming and training competition-ready robotics teams with defined roles and responsibilities.',
    age: '12–18',
    duration: '12–18 months',
    price: 'Fee on request',
    priceNote: 'Institutional & long-term cohort fee schedule',
    highlights: ['Team Formation', 'Role Definition', 'Match Simulation', 'Global Pathways'],
    overview: [
      'Develops cohesive 3–5 member school and college robotics squads with dedicated mechanical, electrical, programming, and pit-crew responsibilities trained under competition simulation.',
    ],
    ...buildStandardEducation('team robotics engineering', 'WRO, Technoxian, FIRST, and National Team Leagues'),
  },
];

export const ALL_COURSES = [...ONLINE_COURSES, ...OFFLINE_WORKSHOPS, ...SPECIAL_PROGRAMS, ...LONG_TERM_PROGRAMS];

export const getCourseBySlug = (slug) => ALL_COURSES.find((c) => c.slug === slug);


export const slugifyCourseTitle = (text = '') =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const formatCompactAge = (rawAge = '10+') => {
  const cleaned = String(rawAge)
    .replace(/\byears?\b/gi, '')
    .replace(/\byrs?\b/gi, '')
    .replace(/-/g, '–')
    .trim();
  return cleaned || '10+';
};

export const normalizeCourseRecord = (item) => {
  if (!item) return null;
  const title = item.title || item.name || 'Untitled Course';
  const slug = item.slug || slugifyCourseTitle(title);
  const baseMatch = ALL_COURSES.find((c) => c.slug === slug || c.title.toLowerCase() === title.toLowerCase());

  const badge =
    item.badge ||
    baseMatch?.badge ||
    (item.section === 'Offline Competitive Robotics Workshops'
      ? 'Offline'
      : item.section === 'Long-Term Competition Programs'
        ? 'Long-Term'
        : 'Online');
  const variant =
    item.variant ||
    baseMatch?.variant ||
    (badge.toLowerCase().includes('advanced') ? 'advanced' : badge.toLowerCase().includes('offline') ? 'offline' : 'online');

  const durationRaw = String(item.duration || baseMatch?.duration || '1 week').replace(/\b2 Week\b/i, '2 weeks');
  const isLongTerm =
    Boolean(item.section === 'Long-Term Competition Programs') ||
    Boolean(baseMatch?.section === 'Long-Term Competition Programs') ||
    /month/i.test(durationRaw);

  const section =
    item.section ||
    baseMatch?.section ||
    (isLongTerm
      ? 'Long-Term Competition Programs'
      : variant === 'offline'
        ? 'Offline Competitive Robotics Workshops'
        : 'Online Courses');

  const age = formatCompactAge(item.age || item.ageGroup || baseMatch?.age || '10+');
  const duration = durationRaw;
  const defaultEdu = buildStandardEducation(title, 'Robotics, AI, and Automation');

  // Fix A6: Never apply 1-week ₹1,999 fee fallback to long-term multi-month programs
  const defaultFee = isLongTerm ? 'Fee on request' : baseMatch?.price || 'Fee on request';
  const resolvedPrice =
    item.price && !(isLongTerm && String(item.price).trim() === '₹1,999')
      ? item.price
      : defaultFee;
  const resolvedPriceNote =
    item.priceNote ||
    baseMatch?.priceNote ||
    (isLongTerm ? 'Institutional & long-term cohort fee schedule' : 'Live sessions & certificate');

  // Fix C13: Remove unverified placeholder "4.9 (120+ reviews)" unless a real non-placeholder rating exists
  const rawRating = String(item.rating || '').trim();
  const rawCount = String(item.ratingCount || '').trim();
  const isPlaceholderRating = !rawRating || (rawRating === '4.9' && (!rawCount || rawCount === '120+'));
  const verifiedRating = isPlaceholderRating ? '' : rawRating;
  const verifiedRatingCount = isPlaceholderRating ? '' : rawCount;

  const baseImages = Array.isArray(baseMatch?.images) ? baseMatch.images : [];
  const rawImages = Array.isArray(item.images) && item.images.length > 0 ? item.images : baseImages;

  return {
    ...baseMatch,
    ...item,
    slug,
    title,
    name: item.name || title,
    section,
    kind: item.kind || baseMatch?.kind || 'arduino',
    icon: item.icon || baseMatch?.icon || 'fa-solid fa-robot',
    badge,
    variant,
    tagline: item.tagline || baseMatch?.tagline || 'Hands-On Learning & Real-World Engineering.',
    description: item.description || baseMatch?.description || '',
    age,
    ageGroup: age,
    duration,
    price: resolvedPrice,
    priceNote: resolvedPriceNote,
    rating: verifiedRating,
    ratingCount: verifiedRatingCount,
    highlights:
      Array.isArray(item.highlights) && item.highlights.length > 0
        ? item.highlights
        : Array.isArray(item.features) && item.features.length > 0
          ? item.features
          : baseMatch?.highlights || ['Hands-On Projects', 'Mentor Support', 'Practical Learning', 'Certified Program'],
    overview:
      Array.isArray(item.overview) && item.overview.length > 0
        ? item.overview
        : baseMatch?.overview || [item.description || `${title} is a structured, hands-on STEM and robotics program.`],
    studentGains:
      Array.isArray(item.studentGains) && item.studentGains.length > 0
        ? item.studentGains
        : baseMatch?.studentGains || defaultEdu.studentGains,
    programEnables:
      Array.isArray(item.programEnables) && item.programEnables.length > 0
        ? item.programEnables
        : baseMatch?.programEnables || defaultEdu.programEnables,
    phases:
      Array.isArray(item.phases) && item.phases.length > 0
        ? item.phases
        : baseMatch?.phases || [
            {
              number: 'Phase 1',
              title: 'Foundations & Setup',
              subtitle: 'Core concepts and tool readiness.',
              topics: ['Introduction to core concepts', 'Environment & safety setup', 'First guided build'],
            },
            {
              number: 'Phase 2',
              title: 'Core Hands-On Skills',
              subtitle: 'Building practical fluency through guided tasks.',
              topics: ['Component / logic integration', 'Guided exercises', 'Debugging basics'],
            },
            {
              number: 'Phase 3',
              title: 'Applied Mini Project',
              subtitle: 'Combining skills into a working system.',
              topics: ['Designing a mini project', 'Testing & iteration', 'Mentor feedback'],
            },
            {
              number: 'Phase 4',
              title: 'Challenge & Optimization',
              subtitle: 'Improving reliability and performance.',
              topics: ['Edge-case handling', 'Performance tuning', 'Peer review'],
            },
            {
              number: 'Phase 5',
              title: 'Final Showcase',
              subtitle: 'Presenting the completed project.',
              topics: ['Project demonstration', 'Documentation & Q&A', 'Certification'],
            },
          ],
    implementation: {
      totalDuration: item.implementation?.totalDuration || baseMatch?.implementation?.totalDuration || duration,
      format: item.implementation?.format || baseMatch?.implementation?.format || 'Live Interactive Sessions',
      batchSize: item.implementation?.batchSize || baseMatch?.implementation?.batchSize || 'Mentored Small Batches',
      mode: item.implementation?.mode || baseMatch?.implementation?.mode || (variant === 'offline' ? 'On-Campus / GRA Lab' : 'Online'),
    },
    images: Array.isArray(rawImages)
      ? rawImages
          .map((img) =>
            typeof img === 'string'
              ? { url: img.trim(), description: '' }
              : img && img.url
                ? { url: img.url.trim(), description: (img.description || '').trim() }
                : null
          )
          .filter((img) => img && img.url)
      : [],
    trainer: item.trainer?.photo
      ? {
          name: item.trainer?.name || 'GRA Lead Robotics Mentor',
          role: item.trainer?.role || 'Competition & STEM Mentor',
          bio:
            item.trainer?.bio ||
            'Experienced robotics engineer and competition mentor guiding students through hands-on builds, debugging, and real-world problem solving.',
          photo: item.trainer?.photo,
        }
      : baseMatch?.trainer?.photo
        ? baseMatch.trainer
        : null,
    addonKits:
      Array.isArray(item.addonKits) && item.addonKits.length > 0
        ? item.addonKits
        : baseMatch?.addonKits || [],
    toolkit:
      Array.isArray(item.toolkit) && item.toolkit.length > 0
        ? item.toolkit
        : baseMatch?.toolkit || [],
  };
};
