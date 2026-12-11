import type { ReadingTestContent } from '../domain/content-schema';

/**
 * Academic Reading Practice Test 1.
 * Original content written for Project IX. Not taken from any published IELTS material.
 */
export const academicPracticeTest1: ReadingTestContent = {
  passages: [
    // -----------------------------------------------------------------------
    // Passage 1 — Questions 1–13
    // -----------------------------------------------------------------------
    {
      title: 'Farming Above the City',
      paragraphs: [
        {
          text: 'For most of the twentieth century, the flat roofs of city buildings were regarded as wasted space, home to little more than water tanks, ventilation units and the occasional satellite dish. Over the past two decades, however, a growing number of architects, community groups and entrepreneurs have begun to see these surfaces differently. Across Europe, North America and East Asia, rooftops are being converted into productive gardens that supply vegetables, herbs and even honey to the neighbourhoods below.',
        },
        {
          text: 'The earliest modern rooftop farms were small, volunteer-run projects. They typically relied on raised wooden beds filled with ordinary garden soil, and their output was modest: a few hundred kilograms of produce a year, much of it given away to the people who had helped to grow it. Supporters valued these projects less for the food itself than for the opportunity they offered city dwellers to reconnect with the seasons and to meet their neighbours.',
        },
        {
          text: 'The weight of soil, however, soon emerged as a serious obstacle. Wet soil is remarkably heavy, and many older roofs were never designed to carry such loads. Before a farm can be installed, an engineer must usually confirm that the structure is strong enough, and in some cases expensive reinforcement work is required. To reduce the load, many newer farms have replaced soil with lightweight growing media made from materials such as coconut fibre and expanded clay, while others have abandoned soil altogether in favour of hydroponic systems, in which plant roots are suspended in water enriched with nutrients.',
        },
        {
          text: 'Hydroponic farms have changed the economics of rooftop growing. Because nutrients are delivered directly to the roots, plants grow quickly and can be packed closely together, and water that is not absorbed is collected and reused rather than lost, so these systems generally need far less water than traditional soil beds. Several commercial operators now sell salad leaves to restaurants and supermarkets within a short distance of the roof where they were grown, and they promote the freshness of produce that may be harvested on the same morning that it is eaten. Critics point out, though, that such systems depend heavily on pumps and, in greenhouses, on artificial lighting, both of which consume electricity.',
        },
        {
          text: 'Rooftop farms also bring benefits that have little to do with food. A roof covered in plants absorbs less heat than one covered in dark roofing material, which helps to keep the building below cooler in summer and can reduce the need for air conditioning. Plants and growing media also hold back rainwater during storms, releasing it slowly and easing pressure on drainage systems that might otherwise overflow. In addition, many farms provide habitats for bees and other pollinating insects, which have struggled in heavily built-up areas.',
        },
        {
          text: 'Despite this enthusiasm, rooftop agriculture remains a tiny part of the urban food supply. Even in cities with the most active projects, rooftop farms produce only a small fraction of the vegetables that residents consume, and staple crops such as wheat and rice, which require large areas of land, are rarely grown at all. Access is another difficulty: many building owners are reluctant to allow the public onto their roofs because of insurance costs and safety concerns.',
        },
        {
          text: 'For these reasons, most researchers now see rooftop farms not as a replacement for conventional agriculture but as a complement to it. Their greatest value, many argue, may lie in education. School groups that visit a working rooftop farm learn where food comes from, how much water and energy it takes to produce, and why seasonal eating matters. In this sense, the most important harvest of a city rooftop may be the knowledge it gives to the people who climb the stairs to see it.',
        },
      ],
      questionGroups: [
        {
          type: 'true-false-not-given',
          instructions:
            'Do the following statements agree with the information given in Reading Passage 1? Choose TRUE if the statement agrees with the information, FALSE if the statement contradicts the information, or NOT GIVEN if there is no information on this.',
          questions: [
            {
              number: 1,
              statement: 'City rooftops were once considered to have little practical value.',
              answer: 'TRUE',
              explanation:
                'Paragraph 1 says flat roofs "were regarded as wasted space" for most of the twentieth century.',
            },
            {
              number: 2,
              statement: 'The first modern rooftop farms were run as profitable businesses.',
              answer: 'FALSE',
              explanation:
                'Paragraph 2 describes them as "small, volunteer-run projects" whose produce was largely "given away".',
            },
            {
              number: 3,
              statement: 'Bee populations in cities have fully recovered because of rooftop farms.',
              answer: 'NOT GIVEN',
              explanation:
                'Paragraph 5 says farms provide habitats for bees, which "have struggled", but nothing is said about populations recovering.',
            },
            {
              number: 4,
              statement: 'Hydroponic systems need more water than soil-based rooftop beds.',
              answer: 'FALSE',
              explanation:
                'Paragraph 4 states that hydroponic systems "generally need far less water than traditional soil beds".',
            },
            {
              number: 5,
              statement:
                'Salad leaves grown on rooftops are more expensive than those from conventional farms.',
              answer: 'NOT GIVEN',
              explanation:
                'Paragraph 4 mentions sales to restaurants and supermarkets but gives no information about prices.',
            },
            {
              number: 6,
              statement:
                'Rooftop farms can help to prevent drainage systems from overflowing during storms.',
              answer: 'TRUE',
              explanation:
                'Paragraph 5: plants hold back rainwater, "easing pressure on drainage systems that might otherwise overflow".',
            },
            {
              number: 7,
              statement: 'Rice is one of the crops most commonly grown on city roofs.',
              answer: 'FALSE',
              explanation:
                'Paragraph 6 says staple crops such as wheat and rice "are rarely grown at all".',
            },
          ],
        },
        {
          type: 'summary-completion',
          instructions:
            'Complete the summary below. Choose ONE WORD ONLY from the passage for each answer.',
          title: 'Benefits and limits of rooftop farms',
          wordLimit: { maxWords: 1, allowNumber: false },
          summary: [
            'A roof covered in plants absorbs less ',
            { gap: 8 },
            ' than a dark roof, which keeps the building cooler and may reduce the use of air conditioning. Rooftop farms also provide ',
            { gap: 9 },
            ' for bees and other pollinating insects. However, they supply only a small share of the vegetables that city ',
            { gap: 10 },
            ' eat, and many building owners keep the public away because of ',
            { gap: 11 },
            ' costs and safety worries. Most researchers therefore regard rooftop farms as a ',
            { gap: 12 },
            ' to conventional agriculture, and many believe that their greatest value lies in ',
            { gap: 13 },
            '.',
          ],
          questions: [
            {
              number: 8,
              answers: ['heat'],
              explanation: 'Paragraph 5: "A roof covered in plants absorbs less heat".',
            },
            {
              number: 9,
              answers: ['habitats', 'habitat'],
              explanation: 'Paragraph 5: "many farms provide habitats for bees".',
            },
            {
              number: 10,
              answers: ['residents'],
              explanation: 'Paragraph 6: "the vegetables that residents consume".',
            },
            {
              number: 11,
              answers: ['insurance'],
              explanation:
                'Paragraph 6: owners are reluctant "because of insurance costs and safety concerns".',
            },
            {
              number: 12,
              answers: ['complement'],
              explanation: 'Paragraph 7: researchers see them "as a complement to it".',
            },
            {
              number: 13,
              answers: ['education'],
              explanation: 'Paragraph 7: "Their greatest value, many argue, may lie in education."',
            },
          ],
        },
      ],
    },

    // -----------------------------------------------------------------------
    // Passage 2 — Questions 14–26
    // -----------------------------------------------------------------------
    {
      title: 'Reading the Ice',
      subtitle: 'How cores drilled from polar ice sheets reveal the history of the climate',
      paragraphs: [
        {
          label: 'A',
          text: 'High on the ice sheets of Greenland and Antarctica, snow that falls each winter does not melt away in summer. Instead, it is gradually buried by the snow of following years, compressed by the growing weight above it and transformed, over decades, into solid ice. Because this process has continued without interruption for hundreds of thousands of years, the ice sheets contain a layered archive of past conditions. Scientists who drill deep cylinders of ice from these sheets, known as ice cores, are able to read this archive in remarkable detail.',
        },
        {
          label: 'B',
          text: 'Drilling an ice core is a slow and demanding operation. Teams typically work during the short polar summer, living in temporary camps where temperatures may still fall far below freezing. A hollow drill, lowered on a cable, cuts a cylinder of ice a few metres long, which is then raised to the surface, measured, labelled and cut into sections. The deepest cores have taken several seasons to complete and reach more than three kilometres below the surface. Every section must be kept frozen throughout its journey to laboratories, often thousands of kilometres away, because even partial melting would destroy the information it contains.',
        },
        {
          label: 'C',
          text: 'In the upper part of a core, individual years can often be distinguished, much like the rings of a tree. Summer snow and winter snow differ slightly in texture and chemistry, producing visible bands that can be counted. Deeper down, however, the layers are squeezed so thin by the weight above them that counting becomes impossible. Here scientists rely instead on recognisable events, such as large volcanic eruptions, which deposit ash and sulphur across wide areas. When such a layer can be matched to an eruption whose date is known from other sources, it acts as a fixed point from which the age of the surrounding ice can be calculated.',
        },
        {
          label: 'D',
          text: 'Perhaps the most valuable feature of ice cores is the air they contain. As snow turns to ice, small pockets of the atmosphere become sealed inside as bubbles. By releasing and analysing this trapped air, researchers can measure the concentrations of gases such as carbon dioxide and methane at the time the ice formed. No other natural record provides such a direct sample of the ancient atmosphere, and these measurements have shown that present-day carbon dioxide levels are higher than at any point in the period covered by the oldest cores.',
        },
        {
          label: 'E',
          text: 'Ice cores also preserve evidence of past temperatures, although this evidence is indirect. Water molecules contain different forms, or isotopes, of hydrogen and oxygen, and the proportion of heavier isotopes in snow depends on the temperature at which it formed. By measuring these proportions along the length of a core, scientists can reconstruct how temperatures have changed over time. The results reveal a long sequence of ice ages separated by shorter, warmer periods, and they also show that some past climate shifts occurred within just a few decades.',
        },
        {
          label: 'F',
          text: 'Today, researchers are searching for ice that is older still. The oldest continuous cores so far cover roughly 800,000 years, but scientists believe that in certain parts of Antarctica ice more than a million years old may survive near the bedrock. Locating such ice requires careful surveys using radar, which can reveal the internal structure of an ice sheet from the surface. If the search succeeds, it may help to explain a puzzling change in the rhythm of the ice ages that took place around a million years ago.',
        },
      ],
      questionGroups: [
        {
          type: 'matching-headings',
          instructions:
            'Reading Passage 2 has six paragraphs, A–F. Choose the correct heading for each paragraph from the list of headings below.',
          headings: [
            { key: 'i', text: 'Clues to temperature hidden in the ice' },
            { key: 'ii', text: 'A sample of ancient air' },
            { key: 'iii', text: 'Why the polar ice sheets form a record' },
            { key: 'iv', text: 'The hunt for an even longer record' },
            { key: 'v', text: 'Protecting cores from contamination in the laboratory' },
            { key: 'vi', text: 'Methods for dating ice at different depths' },
            { key: 'vii', text: 'Collecting cores in harsh conditions' },
            { key: 'viii', text: 'The impact of volcanoes on the global climate' },
            { key: 'ix', text: 'Comparing ice cores with tree rings' },
          ],
          questions: [
            {
              number: 14,
              paragraph: 'A',
              answer: 'iii',
              explanation:
                'Paragraph A explains how snow is buried and turned into ice, creating "a layered archive of past conditions".',
            },
            {
              number: 15,
              paragraph: 'B',
              answer: 'vii',
              explanation:
                'Paragraph B describes the "slow and demanding" drilling work in camps far below freezing.',
            },
            {
              number: 16,
              paragraph: 'C',
              answer: 'vi',
              explanation:
                'Paragraph C contrasts counting annual layers near the top with using volcanic layers deeper down.',
            },
            {
              number: 17,
              paragraph: 'D',
              answer: 'ii',
              explanation:
                'Paragraph D focuses on the trapped air bubbles that give "a direct sample of the ancient atmosphere".',
            },
            {
              number: 18,
              paragraph: 'E',
              answer: 'i',
              explanation:
                'Paragraph E explains how isotopes give indirect evidence of past temperatures.',
            },
            {
              number: 19,
              paragraph: 'F',
              answer: 'iv',
              explanation:
                'Paragraph F describes the search for ice more than a million years old.',
            },
          ],
        },
        {
          type: 'matching-information',
          instructions:
            'Reading Passage 2 has six paragraphs, A–F. Which paragraph contains the following information? You may use any letter more than once.',
          options: ['A', 'B', 'C', 'D', 'E', 'F'],
          questions: [
            {
              number: 20,
              statement:
                'a reference to a technology that can show what lies beneath the surface of the ice',
              answer: 'F',
              explanation:
                'Paragraph F: radar "can reveal the internal structure of an ice sheet from the surface".',
            },
            {
              number: 21,
              statement: 'an explanation of why ice samples must not be allowed to thaw',
              answer: 'B',
              explanation:
                'Paragraph B: sections must stay frozen "because even partial melting would destroy the information".',
            },
            {
              number: 22,
              statement: 'a description of how the seasons can leave visible marks in the ice',
              answer: 'C',
              explanation:
                'Paragraph C: summer and winter snow differ, "producing visible bands that can be counted".',
            },
            {
              number: 23,
              statement: 'a claim that one type of evidence is unique in what it reveals',
              answer: 'D',
              explanation:
                'Paragraph D: "No other natural record provides such a direct sample of the ancient atmosphere".',
            },
          ],
        },
        {
          type: 'sentence-completion',
          instructions:
            'Complete the sentences below. Choose NO MORE THAN TWO WORDS AND/OR A NUMBER from the passage for each answer.',
          wordLimit: { maxWords: 2, allowNumber: true },
          questions: [
            {
              number: 24,
              before: 'As it is buried, snow is',
              after: 'by the weight of later snow and slowly turns into ice.',
              answers: ['compressed'],
              explanation:
                'Paragraph A: snow is "compressed by the growing weight above it and transformed ... into solid ice".',
            },
            {
              number: 25,
              before: 'Large volcanic eruptions leave layers of ash and',
              after: 'that can help scientists to date the ice.',
              answers: ['sulphur', 'sulfur'],
              explanation: 'Paragraph C: eruptions "deposit ash and sulphur across wide areas".',
            },
            {
              number: 26,
              before: 'The oldest continuous ice cores provide a record of about',
              after: 'years.',
              answers: ['800,000', 'eight hundred thousand'],
              explanation:
                'Paragraph F: "The oldest continuous cores so far cover roughly 800,000 years".',
            },
          ],
        },
      ],
    },

    // -----------------------------------------------------------------------
    // Passage 3 — Questions 27–40
    // -----------------------------------------------------------------------
    {
      title: 'In Praise of Idle Minds',
      paragraphs: [
        {
          text: 'Boredom has rarely enjoyed a good reputation. Moral thinkers of earlier centuries treated it as a symptom of laziness, and modern advertisers present it as a problem that their products can solve. Today, with a smartphone in almost every pocket, it has become possible to banish boredom almost entirely: any moment spent waiting for a bus or standing in a queue can be filled with news, messages or games. Yet a growing body of psychological research suggests that in eliminating these empty moments, we may be giving up something of real value.',
        },
        {
          text: 'Psychologists distinguish between the restless, unpleasant feeling of being trapped in a dull situation and the quieter state in which attention drifts away from the task at hand. The latter, usually described as mind-wandering, occupies a surprisingly large share of waking life. Studies that ask volunteers to report their thoughts at random moments during the day have found that people’s minds are elsewhere for a substantial proportion of the time. For many years this was regarded simply as a failure of concentration, and in some situations, such as driving, it clearly can be dangerous.',
        },
        {
          text: 'More recent work, however, has painted a more complicated picture. In one widely discussed type of experiment, participants are first given a deliberately tedious task, such as copying numbers from a telephone directory, and are then asked to think of as many uses as possible for an everyday object. Those who have endured the dull task often produce more original ideas than those who have not. The researchers’ interpretation is that boredom encourages the mind to search for stimulation of its own, and that this internal search can lead to unexpected connections. The effect is not large, and it has not been found in every study, but it has been observed often enough to be taken seriously.',
        },
        {
          text: 'Mind-wandering also appears to play a part in planning. When attention is released from the immediate environment, it frequently turns towards the future: to conversations that have yet to take place, problems that need to be solved, or goals that have not yet been reached. In this sense, a wandering mind is not necessarily an idle one. It may be quietly organising the material of a person’s life, rehearsing possibilities that would be difficult to consider while fully occupied with an external task.',
        },
        {
          text: 'None of this means that boredom should be welcomed without reservation. Chronic boredom, the kind that persists for weeks or months, is associated with low mood and, in some people, with risky behaviour adopted simply as a way of escaping it. There is an important difference between the occasional quiet interval and a life that feels empty of meaning, and it would be foolish to romanticise the latter. I would argue, though, that the occasional interval is precisely what modern habits are most effectively destroying.',
        },
        {
          text: 'The solution is not to abandon technology, which brings obvious benefits, but to use it with more awareness. Schools, for instance, might resist the temptation to fill every minute of the day with structured activity, and parents need not feel guilty when a child complains of having nothing to do. Adults, too, could experiment with leaving their phones in their pockets during short waits and simply noticing where their thoughts lead. Such changes cost nothing, and while they will not transform anyone’s life overnight, they may restore a kind of mental space that has quietly disappeared.',
        },
      ],
      questionGroups: [
        {
          type: 'multiple-choice',
          instructions: 'Choose the correct letter, A, B, C or D.',
          questions: [
            {
              number: 27,
              prompt: 'According to the first paragraph, smartphones have made it possible to',
              options: [
                { key: 'A', text: 'make boredom more enjoyable.' },
                { key: 'B', text: 'avoid boredom almost completely.' },
                { key: 'C', text: 'understand the causes of boredom.' },
                { key: 'D', text: 'reduce the time people spend waiting in queues.' },
              ],
              answer: 'B',
              explanation:
                'Paragraph 1: "it has become possible to banish boredom almost entirely".',
            },
            {
              number: 28,
              prompt: 'What does the writer say about mind-wandering in the second paragraph?',
              options: [
                { key: 'A', text: 'It happens only when people feel bored.' },
                { key: 'B', text: 'It is less common than most people believe.' },
                { key: 'C', text: 'It takes up a considerable part of people’s waking hours.' },
                { key: 'D', text: 'It is never a cause of danger.' },
              ],
              answer: 'C',
              explanation:
                'Paragraph 2: mind-wandering "occupies a surprisingly large share of waking life".',
            },
            {
              number: 29,
              prompt:
                'In the experiment described in the third paragraph, participants who first completed a dull task',
              options: [
                { key: 'A', text: 'were less willing to take part in the second activity.' },
                { key: 'B', text: 'tended to suggest more original uses for an object.' },
                { key: 'C', text: 'copied numbers more accurately than other participants.' },
                { key: 'D', text: 'produced the same ideas as the other participants.' },
              ],
              answer: 'B',
              explanation:
                'Paragraph 3: "Those who have endured the dull task often produce more original ideas".',
            },
            {
              number: 30,
              prompt:
                'What is the writer’s view of the experimental findings in the third paragraph?',
              options: [
                { key: 'A', text: 'They prove that boredom always improves creativity.' },
                { key: 'B', text: 'They are too weak to be worth considering.' },
                { key: 'C', text: 'They are modest but deserve attention.' },
                { key: 'D', text: 'They have been rejected by most researchers.' },
              ],
              answer: 'C',
              explanation:
                'Paragraph 3: "The effect is not large ... but it has been observed often enough to be taken seriously."',
            },
            {
              number: 31,
              prompt: 'According to the fourth paragraph, when the mind wanders it often',
              options: [
                { key: 'A', text: 'returns to memories of the distant past.' },
                { key: 'B', text: 'turns to future events and plans.' },
                { key: 'C', text: 'loses the ability to solve problems.' },
                { key: 'D', text: 'pays closer attention to its surroundings.' },
              ],
              answer: 'B',
              explanation: 'Paragraph 4: attention "frequently turns towards the future".',
            },
          ],
        },
        {
          type: 'yes-no-not-given',
          instructions:
            'Do the following statements agree with the views of the writer in Reading Passage 3? Choose YES if the statement agrees with the views of the writer, NO if the statement contradicts the views of the writer, or NOT GIVEN if it is impossible to say what the writer thinks about this.',
          questions: [
            {
              number: 32,
              statement: 'Moral thinkers of earlier centuries had a negative opinion of boredom.',
              answer: 'YES',
              explanation: 'Paragraph 1: they "treated it as a symptom of laziness".',
            },
            {
              number: 33,
              statement: 'Mind-wandering is harmless in all situations.',
              answer: 'NO',
              explanation:
                'Paragraph 2: "in some situations, such as driving, it clearly can be dangerous".',
            },
            {
              number: 34,
              statement: 'Chronic boredom can be linked to risky behaviour.',
              answer: 'YES',
              explanation:
                'Paragraph 5: chronic boredom is associated "with risky behaviour adopted simply as a way of escaping it".',
            },
            {
              number: 35,
              statement:
                'People who experience chronic boredom are usually less creative than others.',
              answer: 'NOT GIVEN',
              explanation:
                'The writer links chronic boredom to low mood and risky behaviour but says nothing about creativity.',
            },
            {
              number: 36,
              statement: 'The best solution is for people to give up modern technology.',
              answer: 'NO',
              explanation: 'Paragraph 6: "The solution is not to abandon technology".',
            },
          ],
        },
        {
          type: 'summary-completion',
          instructions:
            'Complete the summary using the list of words, A–H, below. Choose the correct letter for each answer.',
          title: 'Making room for idle moments',
          wordBank: [
            { key: 'A', text: 'awareness' },
            { key: 'B', text: 'structured' },
            { key: 'C', text: 'guilty' },
            { key: 'D', text: 'immediate' },
            { key: 'E', text: 'expensive' },
            { key: 'F', text: 'creative' },
            { key: 'G', text: 'frequency' },
            { key: 'H', text: 'proud' },
          ],
          summary: [
            'The writer suggests that the answer lies in using technology with greater ',
            { gap: 37 },
            '. Schools could avoid filling every part of the day with ',
            { gap: 38 },
            ' activities, and parents should not feel ',
            { gap: 39 },
            ' when children say they have nothing to do. Such changes are free, and although their effects will not be ',
            { gap: 40 },
            ', they may give people back some mental space.',
          ],
          questions: [
            {
              number: 37,
              answers: ['A'],
              explanation: 'Paragraph 6: technology should be used "with more awareness".',
            },
            {
              number: 38,
              answers: ['B'],
              explanation:
                'Paragraph 6: schools might not "fill every minute of the day with structured activity".',
            },
            {
              number: 39,
              answers: ['C'],
              explanation: 'Paragraph 6: "parents need not feel guilty".',
            },
            {
              number: 40,
              answers: ['D'],
              explanation:
                'Paragraph 6: the changes "will not transform anyone’s life overnight", so the effects are not immediate.',
            },
          ],
        },
      ],
    },
  ],
};
