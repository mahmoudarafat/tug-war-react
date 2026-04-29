# Match Design and Refactor Code for Math Tug-of-War

This plan details the steps to refactor the main application code to separate the game logic into cleaner components, and to apply a high-fidelity design to match the reference image provided.

## Proposed Changes

We will split `src/App.tsx` into multiple focused components inside a new `src/components` directory, and apply a glassmorphic, dynamic UI design on top of a 3D rendered background image.

### src/components/

#### [NEW] [Numpad.tsx](file:///d:/fotta/apps/math-tug-of-war/src/components/Numpad.tsx)
Extract the Numpad component. We will update the key layout to match the provided image reference (using operators and a cleaner grid) and implement soft glowing hover effects and glassmorphism.

#### [NEW] [TeamStation.tsx](file:///d:/fotta/apps/math-tug-of-war/src/components/TeamStation.tsx)
Extract the Team Station component. This will handle displaying the score, the current multiplication problem, and the numpad. We will apply the glassmorphic card design with correct coloring (Cyan for left, Rose/Red for right) and include the avatar next to the score.

#### [NEW] [Arena.tsx](file:///d:/fotta/apps/math-tug-of-war/src/components/Arena.tsx)
Extract the tug-of-war visual representation into its own component. We will use a generated 3D background image of kids playing tug-of-war and implement a dynamic rope that shifts based on the game score.

### src/

#### [MODIFY] [App.tsx](file:///d:/fotta/apps/math-tug-of-war/src/App.tsx)
Refactor the main App component to manage the overall game state (scores, current questions, rope position) and import the child components (`TeamStation`, `Arena`). We will update the header typography with neon gradients to match the reference design.

#### [MODIFY] [index.css](file:///d:/fotta/apps/math-tug-of-war/src/index.css)
Add global styles, fonts (e.g., 'Inter' or 'Outfit'), and custom CSS variables if needed for the neon glows and glassmorphic effects.

## Assets

- A background image (`tug_of_war_bg.png`) has been generated and will be placed in the `src/assets/` directory to serve as the backdrop for the arena.

## Verification Plan

### Manual Verification
- Run the development server with `npm run dev`.
- Verify the layout correctly splits into the left/right Team Stations and the center Arena.
- Confirm the new UI matches the provided image in terms of typography, glassmorphism, and color scheme.
- Test the game flow: answering correctly should move the rope and update scores without any visual glitches.

## User Review Required

> [!IMPORTANT]
> Please review the plan above. Once approved, I will implement the changes and restructure the components.
