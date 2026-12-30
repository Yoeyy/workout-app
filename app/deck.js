// Your exercise deck. Edit this file to add, remove or rename machines.
//
// Each workout takes one exercise from every slot.
//   name   - also how your history is matched, so renaming starts a fresh history
//   weight - starting weight in lb, used only until you log your first set
//   reps   - starting reps
//   note   - optional line shown on the card
//   how    - the "How to" tab: setup steps, the movement, common mistakes
//
// The how-to text is general guidance in our own words. Machines differ, so the
// placard on the machine and gym staff come first.
const DECK = {
  target: { sets: 3, reps: '8–12' },

  slots: [
    {
      id: 'legs',
      label: 'Legs',
      exercises: [
        {
          name: 'Goblet Squat', weight: 25, reps: 10,
          how: {
            setup: ['Stand with feet about shoulder-width apart.', 'Hold one dumbbell upright against your chest, elbows tucked in.'],
            move: ['Sit down between your heels with your back straight, as low as you can while keeping good form.', 'Push through your whole foot to stand.'],
            avoid: ['Rounding your back.', 'Heels lifting off the floor.'],
          },
        },
        {
          name: 'Leg Press', weight: 90, reps: 10,
          how: {
            setup: ['Sit with back and head against the pad, feet about hip-width on the platform.', 'Set the seat so your knees are bent to about 90 degrees. Know where the safety handles are.'],
            move: ['Push the platform away through your whole foot.', 'Stop just short of straight knees, then return slowly.'],
            avoid: ['Locking your knees at the top.', 'Going so deep that your hips lift off the seat, or letting knees cave in.'],
          },
        },
        {
          name: 'Leg Extension', weight: 40, reps: 10,
          how: {
            setup: ['Line your knees up with the machine’s pivot point.', 'Put the roller pad on your lower shins, just above the ankles.'],
            move: ['Straighten your legs under control and pause briefly.', 'Lower slowly.'],
            avoid: ['Swinging the weight up.', 'Lifting your hips off the seat.'],
          },
        },
        {
          name: 'Dumbbell Lunge', weight: 15, reps: 10, note: 'Weight per dumbbell, reps per leg',
          how: {
            setup: ['Stand tall with a dumbbell in each hand at your sides.'],
            move: ['Step forward and lower until the back knee is just above the floor.', 'Push through the front foot to return, then switch legs.'],
            avoid: ['Front knee caving inward or front heel lifting.', 'Folding your torso far forward.'],
          },
        },
        {
          name: 'Smith Machine Squat', weight: 50, reps: 10, note: 'Weight added to the bar',
          how: {
            setup: ['Set the bar just below shoulder height and the safety stops below your lowest point.', 'Rest the bar on your upper back, not your neck. Place feet slightly ahead of the bar.'],
            move: ['Twist the bar to unhook it, then squat down with control.', 'Stand up and twist to hook it back.'],
            avoid: ['Feet directly under the bar, which pushes knees far forward.', 'Knees caving inward.'],
          },
        },
      ],
    },
    {
      id: 'push',
      label: 'Push',
      exercises: [
        {
          name: 'Chest Press Machine', weight: 50, reps: 10,
          how: {
            setup: ['Set the seat so the handles line up with the middle of your chest.', 'Back flat on the pad, feet down, wrists straight.'],
            move: ['Press forward until your arms are nearly straight.', 'Return slowly.'],
            avoid: ['Shoulders rolling forward off the pad.', 'Locking your elbows hard.'],
          },
        },
        {
          name: 'Dumbbell Bench Press', weight: 25, reps: 10, note: 'Weight per dumbbell',
          how: {
            setup: ['Lie on a flat bench, feet planted, shoulder blades pulled back and down.', 'Hold the dumbbells over your chest with straight wrists.'],
            move: ['Lower slowly to the sides of your mid-chest.', 'Press back up until your arms are straight.'],
            avoid: ['Bouncing at the bottom.', 'Arching your lower back off the bench.'],
          },
        },
        {
          name: 'Shoulder Press Machine', weight: 30, reps: 10,
          how: {
            setup: ['Set the seat so the handles start about shoulder height.', 'Rest your back on the pad and plant your feet.'],
            move: ['Press up until your arms are nearly straight.', 'Lower slowly to the start.'],
            avoid: ['Arching your lower back.', 'Craning your neck forward.'],
          },
        },
        {
          name: 'Incline Dumbbell Press', weight: 20, reps: 10, note: 'Weight per dumbbell',
          how: {
            setup: ['Set the bench to about 45 degrees.', 'Feet planted, shoulder blades back, dumbbells over your upper chest.'],
            move: ['Lower slowly toward your upper chest, elbows under wrists.', 'Press back up.'],
            avoid: ['Arching your lower back.', 'Bent-back wrists.'],
          },
        },
        {
          name: 'Pec Deck', weight: 40, reps: 10,
          how: {
            setup: ['Set the seat so the handles are about chest height, back on the pad.', 'Get into the handles one arm at a time.'],
            move: ['Bring your arms together in a wide arc, keeping the elbow bend fixed.', 'Open slowly until you feel a comfortable chest stretch.'],
            avoid: ['Letting your shoulders roll forward.', 'Stretching further back than is comfortable.'],
          },
        },
      ],
    },
    {
      id: 'pull',
      label: 'Pull',
      exercises: [
        {
          name: 'Lat Pulldown', weight: 60, reps: 10,
          how: {
            setup: ['Set the knee pad snug on your thighs.', 'Grip the bar a bit wider than your shoulders and sit tall.'],
            move: ['Pull the bar to your upper chest, driving elbows down.', 'Let it rise slowly until your arms are straight.'],
            avoid: ['Pulling behind your neck.', 'Leaning far back and swinging.'],
          },
        },
        {
          name: 'Seated Cable Row', weight: 50, reps: 10,
          how: {
            setup: ['Feet on the plate, knees slightly bent, back straight.', 'Start with your arms extended.'],
            move: ['Pull the handle to your stomach and squeeze your shoulder blades.', 'Return slowly.'],
            avoid: ['Rocking your torso back and forth.', 'Rounding your back or shrugging your shoulders.'],
          },
        },
        {
          name: 'Assisted Pull-Up', weight: 90, reps: 8, note: 'Weight is the assist: less is harder',
          how: {
            setup: ['Choose the assist weight. More weight gives more help.', 'Grip the handles, then kneel or stand on the platform, as the machine shows.'],
            move: ['Pull until your chin reaches the handles.', 'Lower slowly until your arms are straight. Step off carefully: the platform rises.'],
            avoid: ['Half reps.', 'Dropping quickly or swinging.'],
          },
        },
        {
          name: 'One-Arm Dumbbell Row', weight: 25, reps: 10, note: 'Reps per arm',
          how: {
            setup: ['Put one knee and hand on a bench, back flat.', 'Let the dumbbell hang from your other hand.'],
            move: ['Pull it toward your hip, elbow close to your side.', 'Lower slowly.'],
            avoid: ['Rounding your back.', 'Twisting or jerking to get the weight up.'],
          },
        },
        {
          name: 'Rear Delt Fly Machine', weight: 30, reps: 12,
          how: {
            setup: ['Sit facing the pad, chest against it.', 'Set the handles about shoulder height.'],
            move: ['With slightly bent arms, sweep the handles out and back until level with your shoulders.', 'Return slowly.'],
            avoid: ['Using so much weight that you jerk it.', 'Shrugging, or swinging your arms past your body.'],
          },
        },
      ],
    },
    {
      id: 'core',
      label: 'Hinge & Core',
      exercises: [
        {
          name: 'Dumbbell Romanian Deadlift', weight: 25, reps: 10, note: 'Weight per dumbbell',
          how: {
            setup: ['Stand with a dumbbell in each hand in front of your thighs, knees slightly bent.'],
            move: ['Push your hips back and slide the weights down your legs, back flat.', 'When you feel a hamstring stretch, drive your hips forward to stand.'],
            avoid: ['Rounding your back.', 'Turning it into a squat by bending your knees more.'],
          },
        },
        {
          name: 'Seated Leg Curl', weight: 50, reps: 10,
          how: {
            setup: ['Line your knees up with the pivot point.', 'Roller behind your lower legs, thigh pad snug, back on the seat.'],
            move: ['Curl your heels down and back.', 'Let them return slowly.'],
            avoid: ['Letting the weight snap back.', 'Lifting your hips or arching your back.'],
          },
        },
        {
          name: 'Back Extension', weight: 0, reps: 12, note: '0 lb means bodyweight',
          how: {
            setup: ['Set the pad just below your hip bones so you can bend at the hips.', 'Secure your feet and cross your arms on your chest.'],
            move: ['Bend forward at the hips with a flat back.', 'Rise until your body is in a straight line.'],
            avoid: ['Arching past straight at the top.', 'Rounding your back or swinging.'],
          },
        },
        {
          name: 'Cable Crunch', weight: 40, reps: 12,
          how: {
            setup: ['Kneel facing the cable and hold the rope beside your head.'],
            move: ['Curl your ribs toward your hips, keeping hips still.', 'Uncurl slowly.'],
            avoid: ['Pulling with your arms.', 'Sitting back and bending only at the hips.'],
          },
        },
        {
          name: 'Ab Crunch Machine', weight: 40, reps: 12,
          how: {
            setup: ['Adjust the seat so the pads or handles sit comfortably, hips against the back.'],
            move: ['Curl your torso forward using your abs.', 'Return slowly.'],
            avoid: ['Pulling mainly with your arms.', 'Using momentum or letting the weight drop.'],
          },
        },
      ],
    },
  ],
};
