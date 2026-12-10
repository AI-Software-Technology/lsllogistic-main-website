import type { Db } from "mongodb";

interface CounterDocument {
  _id: string;
  seq: number;
}

export async function ensureCounterFloor(
  db: Db,
  counterId: string,
  floor: number
): Promise<void> {
  await db.collection<CounterDocument>("counters").updateOne(
    { _id: counterId },
    { $max: { seq: floor } },
    { upsert: true }
  );
}

export async function getNextSequence(
  db: Db,
  counterId: string,
  floor = 0
): Promise<number> {
  if (floor > 0) {
    await ensureCounterFloor(db, counterId, floor);
  }
  const result = await db.collection<CounterDocument>("counters").findOneAndUpdate(
    { _id: counterId },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: "after" }
  );
  return result?.seq ?? 1;
}
