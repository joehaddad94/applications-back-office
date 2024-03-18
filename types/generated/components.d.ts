import type { Schema, Attribute } from '@strapi/strapi';

export interface AddressResidence extends Schema.Component {
  collectionName: 'components_address_residences';
  info: {
    displayName: 'residence';
    icon: 'archway';
    description: '';
  };
  attributes: {
    area: Attribute.String;
    street: Attribute.String;
    building: Attribute.String;
  };
}

export interface EducationEducation extends Schema.Component {
  collectionName: 'components_education_educations';
  info: {
    displayName: 'education';
    icon: 'window-maximize';
    description: '';
  };
  attributes: {
    degree_type: Attribute.String & Attribute.DefaultTo<'N/A'>;
    semesters_left: Attribute.String & Attribute.DefaultTo<'N/A'>;
    institution: Attribute.String & Attribute.DefaultTo<'N/A'>;
    field_of_study: Attribute.String & Attribute.DefaultTo<'N/A'>;
    major_title: Attribute.String & Attribute.DefaultTo<'N/A'>;
  };
}

export interface GradesGrades extends Schema.Component {
  collectionName: 'components_grades_grades';
  info: {
    displayName: 'grades';
    description: '';
  };
  attributes: {
    courseWorkId: Attribute.String;
    state: Attribute.String;
    assignedGrade: Attribute.String;
    submissionId: Attribute.String;
  };
}

export interface HobbyHobby extends Schema.Component {
  collectionName: 'components_hobby_hobbies';
  info: {
    displayName: 'hobby';
    icon: 'baseball-ball';
  };
  attributes: {
    hobby_name: Attribute.String;
  };
}

export interface OutcomesLookingToGetFromProgram extends Schema.Component {
  collectionName: 'components_outcomes_looking_to_get_from_programs';
  info: {
    displayName: 'looking_to_get_from_program';
  };
  attributes: {
    outcome_name: Attribute.String;
  };
}

export interface PhysicalDisabilityPhysicalDisability extends Schema.Component {
  collectionName: 'components_physical_disability_physical_disabilities';
  info: {
    displayName: 'physical_disability';
  };
  attributes: {};
}

export interface SkillSkill extends Schema.Component {
  collectionName: 'components_skill_skills';
  info: {
    displayName: 'skill';
    icon: 'book-open';
  };
  attributes: {
    skill_name: Attribute.String;
    proficiency: Attribute.String;
  };
}

export interface TimingPreferenceTimingPreference extends Schema.Component {
  collectionName: 'components_timing_preference_timing_preferences';
  info: {
    displayName: 'timing_preference';
    description: '';
  };
  attributes: {};
}

export interface WhatDisabilityWhatDisability extends Schema.Component {
  collectionName: 'components_what_disability_what_disabilities';
  info: {
    displayName: 'what_disability';
  };
  attributes: {};
}

declare module '@strapi/types' {
  export module Shared {
    export interface Components {
      'address.residence': AddressResidence;
      'education.education': EducationEducation;
      'grades.grades': GradesGrades;
      'hobby.hobby': HobbyHobby;
      'outcomes.looking-to-get-from-program': OutcomesLookingToGetFromProgram;
      'physical-disability.physical-disability': PhysicalDisabilityPhysicalDisability;
      'skill.skill': SkillSkill;
      'timing-preference.timing-preference': TimingPreferenceTimingPreference;
      'what-disability.what-disability': WhatDisabilityWhatDisability;
    }
  }
}
