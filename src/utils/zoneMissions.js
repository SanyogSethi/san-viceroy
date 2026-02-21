// Zone-based procedural missions (merged into Narrative Feed from Mission Terminal).

function scenarioFlavor(scenario) {
  if (scenario === 'crisis') return { prefix: '[Crisis] ', hint: 'Supply shock, emergency protocol.' }
  if (scenario === 'election') return { prefix: '[Election] ', hint: 'Civic engagement, voting behavior.' }
  if (scenario === 'protest') return { prefix: '[Protest] ', hint: 'Civil unrest, mobilization.' }
  return { prefix: '', hint: '' }
}

export function urgencyTag(urgency) {
  if (urgency === 'now') return { label: 'Urgent mission', className: 'bg-neon-red/20 text-neon-red' }
  if (urgency === 'night') return { label: 'Tonight', className: 'bg-neon-amber/20 text-neon-amber' }
  return { label: 'Low visibility', className: 'bg-neon-cyan/15 text-neon-cyan' }
}

export const RESPECT_TITLES_FOR_LEVEL = ['Ghost Asset', 'Known Variable', 'Neighborhood Myth', 'Kingmaker', 'Viceroy Adjacent']

export function buildMissions(zones, respectLevel, cityScenario = 'default') {
  const flavor = scenarioFlavor(cityScenario)
  const seeds = (zones || []).map((z) => {
    if (z.mood === 'panic') {
      return {
        id: `m_${z.id}_quietline`,
        zoneId: z.id,
        urgency: 'now',
        minRespect: undefined,
        title: flavor.prefix + 'Quiet the line without forcing it',
        context:
          "A queue formed. It's feeding itself. If the line turns into a story, the district turns into a script.",
        choices: [
          {
            label: 'Seed a "limited drop" rumor — then redirect it',
            outcome: {
              narrativeSignal:
                'The line moved where you wanted. Nobody felt ordered. They felt early.',
              newMood: 'attention_storm',
              respectDelta: 1,
            },
          },
          {
            label: 'Offer a "shortcut" through a trusted face',
            outcome: {
              narrativeSignal:
                'A few key citizens stopped escalating. The rest followed the calm like it was their idea.',
              newMood: 'cooperation',
              respectDelta: 1,
            },
          },
          {
            label: 'Turn waiting into a ritual (music, schedule, rhythm)',
            outcome: {
              narrativeSignal:
                'The line stopped being a threat and started being a routine. Routine is control with better PR.',
              newMood: 'cooperation',
              respectDelta: 1,
            },
          },
        ],
      }
    }

    if (z.mood === 'attention_storm') {
      return {
        id: `m_${z.id}_signal`,
        zoneId: z.id,
        urgency: 'night',
        minRespect: undefined,
        title: flavor.prefix + 'Hijack the narrative signal (ethically)',
        context:
          'The district is vibrating. Nobody is listening — everyone is broadcasting. Your job is to make "helpful" louder than "harmful."',
        choices: [
          {
            label: 'Boost a meme that rewards coordination',
            outcome: {
              narrativeSignal:
                'The feed turned coordination into status. People chased respect, not chaos.',
              newMood: 'cooperation',
              respectDelta: 1,
            },
          },
          {
            label: 'Leak a "behind-the-scenes" story that cools the temperature',
            outcome: {
              narrativeSignal:
                'The district still talked — but slower. Slower talk means fewer cascades.',
              newMood: 'attention_storm',
              respectDelta: 1,
            },
          },
          {
            label: 'Create access: invite-only guidance, not public preaching',
            outcome: {
              narrativeSignal:
                "People didn't feel corrected. They felt selected. Selection is a gentle lever.",
              newMood: 'cooperation',
              respectDelta: 1,
            },
          },
        ],
      }
    }

    return {
      id: `m_${z.id}_privilege`,
      zoneId: z.id,
      urgency: 'low',
      minRespect: 2,
      title: flavor.prefix + 'Reward the behavior you want to see',
      context:
        (flavor.hint ? flavor.hint + ' ' : '') +
        'The district is already coordinating. This is where you lock it in: incentives, access, and a story people want to repeat.',
      choices: [
        {
          label: 'Grant early access to the next mission chain',
          outcome: {
            narrativeSignal:
              'Coordination became a privilege. Privilege spreads faster than sermons.',
            newMood: 'cooperation',
            respectDelta: 1,
          },
        },
        {
          label: 'Crown a local legend (publicly, lightly, plausibly)',
          outcome: {
            narrativeSignal:
              'A new role appeared: "the one who keeps things steady." People copied the role.',
            newMood: 'cooperation',
            respectDelta: respectLevel >= 2 ? 1 : 0,
          },
        },
        {
          label: 'Make coordination look dangerous (in a cool way)',
          outcome: {
            narrativeSignal:
              "They didn't feel managed. They felt like insiders. Insider energy is sticky.",
            newMood: 'attention_storm',
            respectDelta: 1,
          },
        },
      ],
    }
  })
  return seeds.slice(0, 6)
}
