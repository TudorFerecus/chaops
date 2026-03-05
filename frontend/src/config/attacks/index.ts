import attacksArray from './attacks_registry.json';

export interface AttackFieldSchema {
  label: string;
  unit: string;
  type: string;
  default?: string;
}

export interface AttackSchema {
  type: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  fields: Record<string, AttackFieldSchema>;
}

export const ATTACK_OPTIONS: AttackSchema[] =
  attacksArray as unknown as AttackSchema[];

export const ATTACK_REGISTRY: Record<string, AttackSchema> =
  ATTACK_OPTIONS.reduce(
    (acc, attack) => {
      acc[attack.type] = attack;
      return acc;
    },
    {} as Record<string, AttackSchema>,
  );

export const getAttackSchema = (type: string): AttackSchema | undefined => {
  return ATTACK_REGISTRY[type];
};
