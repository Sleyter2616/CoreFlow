import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import type { Exercise } from "@prisma/client";

interface FitnessProfile {
  type: string;
  difficulty: string;
  fitnessGoal: string;
  workoutFrequency: number;
  experienceLevel: string;
  currentBenchPress?: number;
  currentSquat?: number;
  currentDeadlift?: number;
  injuries: string;
  equipment: string[];
  focusAreas: string[];
  timeAvailable: number;
}

// Helper function to calculate appropriate weight based on current maxes
function calculateWeight(max: number | undefined, percentageOfMax: number): number {
  if (!max) return 0;
  return Math.round((max * percentageOfMax) / 5) * 5; // Round to nearest 5
}

// Helper function to determine sets and reps based on fitness goal
function getSetsAndReps(goal: string) {
  switch (goal) {
    case "build_muscle":
      return { sets: 4, reps: 8, intensity: 0.75 }; // 75% of max, 4x8
    case "increase_strength":
      return { sets: 5, reps: 5, intensity: 0.85 }; // 85% of max, 5x5
    case "lose_weight":
      return { sets: 3, reps: 15, intensity: 0.65 }; // 65% of max, 3x15
    case "improve_endurance":
      return { sets: 3, reps: 12, intensity: 0.7 }; // 70% of max, 3x12
    default:
      return { sets: 3, reps: 10, intensity: 0.7 }; // Default: 70% of max, 3x10
  }
}

function generateWorkoutPlan(profile: FitnessProfile, exercises: Exercise[]) {
  const { fitnessGoal, focusAreas, equipment, timeAvailable, experienceLevel } = profile;

  // Determine exercise distribution based on focus areas
  const exercisesPerArea = Math.max(1, Math.floor(timeAvailable / (focusAreas.length * 10)));
  const used = new Set<string>();
  const workoutExercises = [];
  let order = 1;

  // Generate exercises for each focus area
  for (const area of focusAreas) {
    const areaExercises = exercises.filter(exercise =>
      !used.has(exercise.id) && exercise.muscle.includes(area) &&
      exercise.equipment.every(item => equipment.includes(item))
    ).slice(0, exercisesPerArea);

    for (const exercise of areaExercises) {
      used.add(exercise.id);
      const { sets, reps, intensity } = getSetsAndReps(fitnessGoal);
      
      // A missing lift is not a weight. Leave unmatched exercises unloaded.
      const name = exercise.name.toLowerCase();
      let max: number | undefined;
      if (!exercise.equipment.includes("none")) {
        if (name.includes("bench")) max = profile.currentBenchPress;
        else if (name.includes("squat")) max = profile.currentSquat;
        else if (name.includes("deadlift")) max = profile.currentDeadlift;
      }
      const weight = max && max > 0 ? calculateWeight(max, intensity) : null;

      workoutExercises.push({
        exerciseId: exercise.id,
        sets,
        reps,
        weight,
        order: order++,
      });
    }
  }

  return {
    name: `${experienceLevel} ${fitnessGoal.replace("_", " ")} Workout`,
    type: profile.type,
    difficulty: profile.experienceLevel,
    duration: timeAvailable,
    calories: timeAvailable * 8, // Rough estimate of calories burned
    exercises: workoutExercises,
  };
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const profile: FitnessProfile = await request.json();

    if (!Array.isArray(profile.equipment) || !profile.equipment.length ||
        !Array.isArray(profile.focusAreas) || !profile.focusAreas.length) {
      return new NextResponse("Select equipment and at least one focus area.", { status: 422 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    });

    if (!user) {
      return new NextResponse("User not found", { status: 404 });
    }

    // Get available exercises
    const exercises = await prisma.exercise.findMany({
      orderBy: { id: "asc" },
      where: {
        equipment: {
          hasSome: profile.equipment,
        },
      },
    });

    const workoutPlan = generateWorkoutPlan(profile, exercises);
    if (!workoutPlan.exercises.length) {
      return new NextResponse("No exercises match. Change the equipment or focus areas.", { status: 422 });
    }

    // Create the workout
    const workout = await prisma.workout.create({
      data: {
        userId: user.id,
        name: workoutPlan.name,
        type: workoutPlan.type,
        difficulty: workoutPlan.difficulty,
        duration: workoutPlan.duration,
        calories: workoutPlan.calories,
        exercises: {
          create: workoutPlan.exercises.map((exercise) => ({
            exerciseId: exercise.exerciseId,
            sets: exercise.sets,
            reps: exercise.reps,
            weight: exercise.weight,
            order: exercise.order,
          })),
        },
      },
    });

    return NextResponse.json(workout);
  } catch (error) {
    console.error("Error generating workout:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
