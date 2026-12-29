// Your exercise deck. Edit this file to add, remove or rename machines.
//
// Each workout takes one exercise from every slot.
//   name   - also how your history is matched, so renaming starts a fresh history
//   weight - starting weight in lb, used only until you log your first set
//   reps   - starting reps
//   note   - optional line shown on the card
const DECK = {
  target: { sets: 3, reps: '8–12' },

  slots: [
    {
      id: 'legs',
      label: 'Legs',
      exercises: [
        { name: 'Goblet Squat', weight: 25, reps: 10 },
        { name: 'Leg Press', weight: 90, reps: 10 },
        { name: 'Leg Extension', weight: 40, reps: 10 },
        { name: 'Dumbbell Lunge', weight: 15, reps: 10, note: 'Weight per dumbbell, reps per leg' },
        { name: 'Smith Machine Squat', weight: 50, reps: 10, note: 'Weight added to the bar' },
      ],
    },
    {
      id: 'push',
      label: 'Push',
      exercises: [
        { name: 'Chest Press Machine', weight: 50, reps: 10 },
        { name: 'Dumbbell Bench Press', weight: 25, reps: 10, note: 'Weight per dumbbell' },
        { name: 'Shoulder Press Machine', weight: 30, reps: 10 },
        { name: 'Incline Dumbbell Press', weight: 20, reps: 10, note: 'Weight per dumbbell' },
        { name: 'Pec Deck', weight: 40, reps: 10 },
      ],
    },
    {
      id: 'pull',
      label: 'Pull',
      exercises: [
        { name: 'Lat Pulldown', weight: 60, reps: 10 },
        { name: 'Seated Cable Row', weight: 50, reps: 10 },
        { name: 'Assisted Pull-Up', weight: 90, reps: 8, note: 'Weight is the assist: less is harder' },
        { name: 'One-Arm Dumbbell Row', weight: 25, reps: 10, note: 'Reps per arm' },
        { name: 'Rear Delt Fly Machine', weight: 30, reps: 12 },
      ],
    },
    {
      id: 'core',
      label: 'Hinge & Core',
      exercises: [
        { name: 'Dumbbell Romanian Deadlift', weight: 25, reps: 10, note: 'Weight per dumbbell' },
        { name: 'Seated Leg Curl', weight: 50, reps: 10 },
        { name: 'Back Extension', weight: 0, reps: 12, note: '0 lb means bodyweight' },
        { name: 'Cable Crunch', weight: 40, reps: 12 },
        { name: 'Ab Crunch Machine', weight: 40, reps: 12 },
      ],
    },
  ],
};
