/* The works in the 3D gallery (art.js), and where each one hangs. 1 unit is about a metre. */
export const artworks = [

    // ROOM 1, LEFT WALL: the first large work you see on the way in
    {
        title: "Child of the Wilderness",
        year: "2026",
        medium: "Pastel and charcoal on paper, 5 × 7 ft",
        description:
            "My final project for Drawing 1. The title comes from “Learn to Be Lonely,” the last song on The Phantom of the Opera soundtrack.",
        image: "web/ArtFiles/1200/img17.jpg",
        alt: "A large pastel and charcoal drawing of a child in a blue shirt clinging to a huge black-and-white bird in flight, above grass, hedges and water",
        position: [ -6.84, 3.2, 1.1 ],
        rotation: [ 0, Math.PI / 2, 0 ],
        maxWidth: 3.5,
        maxHeight: 4.9,
        label: "left"
    },

    // ROOM 2, RIGHT WALL
    {
        title: "Nervous",
        year: "2026",
        medium: "Charcoal and conté on paper",
        description:
            "The midterm portrait for my Drawing 1 class. Inspired by Self-Portrait, 1912 by Otto Dix, I attempted to recreate the subversion of expectations from the original painting as best as I could but ultimately went in another direction emphasizing the loneliness of the single flower. I was delighted to find that I received a 100 on this assignment; though my professor did point out that the hand is a bit disproportional to the rest of the figure.",
        image: "web/ArtFiles/1200/img16.jpg?v=2",
        alt: "A charcoal self-portrait of a young woman in a dark sweater holding a single wilting flower",
        position: [ 6.84, 3.1, -5.6 ],
        rotation: [ 0, -Math.PI / 2, 0 ]
    },


    // =================================================
    // ROOM 1 LEFT WALL
    // =================================================
    // OPPOSITE STILL LIFE IN BLUE
    //
    // Three pieces are distributed horizontally along
    // the left wall.
    // =================================================

    {
        title: "Dad's Tan Hua Flower",
        year: "2025",
        medium: "Acrylic painting on canvas",
        description:
            "My father is a proud plant dad. The Tan Hua flower, famously known as the Queen of the Night, is a cactus bloom that opens only for a single evening a year starting at sunset and wilting by sunrise. Having never before seen him so excited about a plant, I painted it for him to preserve that moment forever.",
        image: "web/ArtFiles/1200/img1.jpg?v=2",

        position: [
            -6.84, 3.3, 6.5
        ],

        rotation: [ 0, Math.PI / 2, 0 ],

        maxWidth: 3.4,
        maxHeight: 3.4
    },


    // =================================================
    // ROOM 1 LEFT DIVIDER WALL
    // =================================================

    {
        title: "Heaven is Quiet",
        year: "2026",
        medium: "Acrylic painting on canvas",
        description:
            "Sweet eternal silence.",
        image: "web/ArtFiles/1200/img3.jpg?v=2",

        position: [
            -3.9,
            3.1,
            -1.84
        ],

        rotation: [
            0,
            0,
            0
        ]
    },


    // =================================================
    // ROOM 1 RIGHT DIVIDER WALL
    // =================================================

    {
        title: "Lone Star",
        year: "2025",
        medium: "Acrylic painting on canvas",
        description:
            "I was lucky enough to visit the original statue this painting is depicting which is The Little Mermaid, located in Copenhagen, Denmark. Unfortunately, my brother managed to slip on a rock and fall into the ocean right next to the statue in front of all the tourists.",
        image: "web/ArtFiles/1200/img2.jpg?v=2",

        position: [
            3.9,
            3.1,
            -1.84
        ],

        rotation: [
            0,
            0,
            0
        ]
    },


    // =================================================
    // ROOM 1 RIGHT WALL
    // =================================================
    // CENTERED ON THE WALL
    // =================================================

    {
        title: "Still Life in Blue",
        year: "2024",
        medium: "Pastel and acrylic paint on paper",
        description:
            "I like the texture and colors I used here.",
        image: "web/ArtFiles/1200/img7.jpg?v=2",

        position: [ -3.9, 3.1, -2.16 ],

        rotation: [ 0, Math.PI, 0 ]
    },


    // =================================================
    // ROOM 2 / ROOM 3 PARTITION
    // LEFT SIDE
    // =================================================
    // THE MINE IN MY MIND
    //
    // Placed slightly into Room 2's side of the
    // partition and slightly forward from the wall
    // to prevent z-fighting.
    // =================================================

    {
        title: "The Mine in my Mind",
        year: "2024",
        medium: "Acrylic marker and paint on canvas",
        description:
            "I created this piece as an exploration of my mental health, as I was in a creative slump at the time.",
        image: "web/ArtFiles/1200/img4.jpg?v=2",

        position: [
            -3.9,
            3.1,
            -13.80
        ],

        rotation: [
            0,
            0,
            0
        ]
    },


    // =================================================
    // ROOM 2 LEFT WALL
    // =================================================

    {
        title: "Mitosis",
        year: "2024",
        medium: "Acrylic paint on canvas",
        description:
            "I created this piece to explore the textures and ideas of separating an individual from a part of themselves. In this case, it was the beauty standard that I had familiarized myself with online. Luscious, curly hair, a small nose, big lips and big eyes were all traits I found myself lacking and frustrated that I couldn't change. This piece demonstrates the acknowledgment that I don't have to fit into that beauty standard and separating myself from it, while still recognizing the grasp it has on me and my life.",
        image: "web/ArtFiles/1200/img10.jpg?v=2",

        position: [
            -6.84,
            3.1,
            -10.0
        ],

        rotation: [
            0,
            Math.PI / 2,
            0
        ]
    },


    // =================================================
    // ROOM 2 / ROOM 3 PARTITION
    // RIGHT SIDE
    // =================================================
    // PALIMPSEST
    //
    // This is the RIGHT partition section.
    // =================================================

    {
        title: "Palimpsest",
        year: "2024",
        medium: "Charcoal on paper",
        description:
            "A palimpsest is defined by the Oxford Language Library as 'a manuscript or piece of writing material on which the original writing has been effaced to make room for later writing but of which traces remain'. This piece to me is both literally and metaphorically a palimpsest since the paper used in its creation was originally blueprints for a house, before then becoming a protective layer for a table from paint and markers until it finally reached my easel. Although much of the color is covered in the more busy patches of the piece, there are still traces of its original writing in the corners and empty parts. Metaphorically, big industrial infrastructure and factories are the later writings that have been written over the effaced, original writing, the nature and land that had existed there before it.",
        image: "web/ArtFiles/1200/img9.jpg?v=2",

        position: [
            3.9,
            3.1,
            -13.80
        ],

        rotation: [
            0,
            0,
            0
        ]
    },


    // =================================================
    // ROOM 2 LEFT WALL
    // =================================================

    {
        title: "Salty Soup",
        year: "2026",
        medium: "Ink and paper on canvas",
        description:
            "A meal flavored by my own tears.",
        image: "web/ArtFiles/1200/img12.jpg?v=2",

        position: [
            -6.84,
            3.1,
            -5.5
        ],

        rotation: [
            0,
            Math.PI / 2,
            0
        ]
    },


    // =================================================
    // ROOM 2 RIGHT WALL
    // =================================================

    {
        title: "The Disparity of Abandonment",
        year: "2024",
        medium: "Ink, alcohol marker and gel pen on paper",
        description:
            "I created this piece to explore the difference in mood created by different line weights, as well as to create an environment through art that conveyed abandonment. Although I initially had not planned on drawing a dog into the scene or the ray of light that it steps into, I like that it is not the first subject you notice with the building and the clutter of broken objects overwhelmingly standing out. But once you look closer, the lone dog seems like the main character of the entire piece; it is the only thing with a semblance of movement or being alive.",
        image: "web/ArtFiles/1200/img11.jpg?v=2",

        position: [
            6.84,
            3.1,
            -10.2
        ],

        rotation: [
            0,
            -Math.PI / 2,
            0
        ]
    },


    // =================================================
    // ROOM 3 RIGHT WALL
    // Quick Breakfast and Lunch are centered together
    // on the former book-display wall.
    // =================================================

    {
        title: "Quick Breakfast",
        year: "2024",
        medium: "Multimedia on paper",
        description:
            "As an individual has become increasingly more dependent on caffeine to make it through the day, I felt inspired to create a piece based on it. To me, this piece exemplifies what you're putting into your body every time you drink tea, coffee, or energy drinks, which ultimately can hurt you when overconsumed. When it came to the caffeine molecules at the front, I had to do some research to recall my chemistry understanding of the structure so that I could gather the materials necessary for the project.",
        image: "web/ArtFiles/1200/img5.jpg?v=2",

        position: [
            6.84,
            3.1,
            -21.85
        ],

        rotation: [
            0,
            -Math.PI / 2,
            0
        ],

        maxWidth: 5.22,
        maxHeight: 5.58
    },

    {
        title: "Lunch",
        year: "2024",
        medium: "Multimedia",
        description:
            "Probably my favorite piece I've created so far. Pretty self-explanatory. The chicken nuggets are from Chick-Fil-A.",
        image: "web/ArtFiles/1200/img8.jpg?v=2",

        position: [
            6.84,
            3.1,
            -16.7
        ],

        rotation: [
            0,
            -Math.PI / 2,
            0
        ],

        maxWidth: 2.61,
        maxHeight: 3.78
    },


    {
        title: "Untitled",
        year: "",
        medium: "",
        description: "",
        image: "web/ArtFiles/1200/img15.jpg?v=2",

        position: [
            0,
            3.5,
            9.84
        ],

        rotation: [
            0,
            Math.PI,
            0
        ],

        maxWidth: 10.8,
        maxHeight: 5.58
    },


    // =================================================
    // ROOM 3 RIGHT WALL
    // =================================================
    // NEXT TO DISPARITY OF ABANDONMENT
    // =================================================

    {
        title: "Row Row Row Your Boat",
        year: "2026",
        medium: "Acrylic paint on canvas",
        description:
            "At the time of painting this artwork I was 19 years old. 20 wasn't too far off; I was getting older than I thought. A distant dream was the ignorant joy of my youth or something like that.",
        image: "web/ArtFiles/1200/img13.jpg?v=2",

        position: [
            6.84,
            3.1,
            4.0
        ],

        rotation: [
            0,
            -Math.PI / 2,
            0
        ],

        maxWidth: 6.2,
        maxHeight: 5
    },


    // =================================================
    // ROOM 3 BACK WALL
    // =================================================

    {
        title: "Touch Grass",
        year: "2025",
        medium: "Acrylic painting on canvas",
        description:
            "Just a little reminder to go outside. I often passed this tree stump on my way to my high school tutoring job and I was almost fascinated by the life within and around it.",
        image: "web/ArtFiles/1200/img14.jpg?v=2",

        position: [
            0,
            3.5,
            -25.84
        ],

        rotation: [
            0,
            0,
            0
        ],

        largeArtwork: true
    },


    // =================================================
    // ROOM 3 LEFT WALL
    // =================================================

    {
        title: "Even Fish can Drown",
        year: "2024",
        medium: "Ink, alcohol marker and gel pen on paper",
        description:
            "Even though fish are born in, raised in, and spend their whole life swimming and living in the water, they can 'drown' as well when not enough air gets through their gills. Although we're the creators, the consumers, and the discarders of trash, that does not mean it will not somehow bite us back. Ending up in landfills, the ocean, and in our air and food is effectively our form of 'drowning', as something we are so familiar with can be dangerous to us.",
        image: "web/ArtFiles/1200/img6.jpg?v=2",

        position: [
            -6.84,
            3.1,
            -20
        ],

        rotation: [
            0,
            Math.PI / 2,
            0
        ],

        largeArtwork: true,
        sizeScale: 0.8
    }

];
