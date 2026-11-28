type LocalizedText = {
  en: string;
  zh: string;
};

type SampleWord = {
  id: string;
  label: LocalizedText;
  count: number;
  accounts: Array<{
    personId: string;
    quote: LocalizedText;
  }>;
};

export const TRANSPORT_COMPARISON_SAMPLE = [
  {
    id: 'metro',
    label: { en: 'Metro', zh: '地铁' },
    words: [
      {
        id: 'reliable',
        label: { en: 'reliable', zh: '可靠' },
        count: 9,
        accounts: [
          {
            personId: 'person001',
            quote: {
              en: 'If I leave around the same time each morning, I can plan the rest of the trip around the train.',
              zh: '如果我每天早上差不多同一时间出门，就能以地铁为基准安排后面的行程。',
            },
          },
          {
            personId: 'person002',
            quote: {
              en: 'When the train keeps its rhythm, I know when I will get to class.',
              zh: '列车按稳定的节奏运行时，我就知道自己什么时候能到学校。',
            },
          },
          {
            personId: 'person003',
            quote: {
              en: 'I can plan a workday more easily when the journey does not change much.',
              zh: '出行时间变化不大时，我更容易安排一天的工作。',
            },
          },
        ],
      },
      {
        id: 'connected',
        label: { en: 'connected', zh: '连通' },
        count: 7,
        accounts: [
          {
            personId: 'person002',
            quote: {
              en: 'Changing lines takes a little time, but it lets me reach places across the city without arranging a ride.',
              zh: '换乘会多花一点时间，但我不用另外找车，也能去到城市另一边。',
            },
          },
          {
            personId: 'person004',
            quote: {
              en: 'The stations connect my neighbourhood to places I used to reach only by car.',
              zh: '这些车站把我住的片区和过去只能开车去的地方连了起来。',
            },
          },
          {
            personId: 'person005',
            quote: {
              en: 'I can cross several districts and stay on the same network.',
              zh: '我可以穿过好几个区，全程都在同一张地铁网络里出行。',
            },
          },
        ],
      },
      {
        id: 'crowded',
        label: { en: 'crowded', zh: '拥挤' },
        count: 6,
        accounts: [
          {
            personId: 'person001',
            quote: {
              en: 'At rush hour the carriage can be packed, so I avoid carrying anything bulky.',
              zh: '高峰时段车厢会很挤，所以我尽量不带体积太大的东西。',
            },
          },
          {
            personId: 'person004',
            quote: {
              en: 'When it is crowded, I wait for the next train if I can.',
              zh: '车厢太挤的时候，如果时间允许，我会等下一班车。',
            },
          },
          {
            personId: 'person005',
            quote: {
              en: 'The busiest part of my journey is standing room only.',
              zh: '我这段路最繁忙的时候，车厢里几乎只能站着。',
            },
          },
        ],
      },
      {
        id: 'metro-direct',
        label: { en: 'direct', zh: '直达' },
        count: 5,
        accounts: [
          {
            personId: 'person003',
            quote: {
              en: 'The station near my shop makes the last part of my journey straightforward.',
              zh: '店附近就有车站，最后一段路走起来很方便。',
            },
          },
          {
            personId: 'person006',
            quote: {
              en: 'Once I am on the train, I can go straight to the station by my destination.',
              zh: '上了地铁以后，我可以直接坐到目的地附近的车站。',
            },
          },
          {
            personId: 'person007',
            quote: {
              en: 'The train takes me straight across town without a road transfer.',
              zh: '坐地铁可以直接穿过城区，不用在路上换车。',
            },
          },
        ],
      },
      {
        id: 'predictable',
        label: { en: 'predictable', zh: '可预期' },
        count: 4,
        accounts: [
          {
            personId: 'person002',
            quote: {
              en: 'Even when it is busy, I know which train to take and about how long the trip will be.',
              zh: '即使人多，我也知道该坐哪趟车，路上大概要花多久。',
            },
          },
          {
            personId: 'person006',
            quote: {
              en: 'My route is familiar now, so I can estimate the journey before I leave.',
              zh: '现在这条路线我已经很熟悉，出门前就能估算出行时间。',
            },
          },
          {
            personId: 'person007',
            quote: {
              en: 'I know where to transfer and which exit is closest.',
              zh: '我知道在哪里换乘，也知道哪个出口离目的地最近。',
            },
          },
        ],
      },
      {
        id: 'frequent',
        label: { en: 'frequent', zh: '班次密集' },
        count: 8,
        accounts: [
          {
            personId: 'person001',
            quote: {
              en: 'There is usually another train soon, so I rarely wait long.',
              zh: '通常很快就有下一班车，所以我很少需要等太久。',
            },
          },
          {
            personId: 'person005',
            quote: {
              en: 'If one train is full, I can wait a few minutes for the next one.',
              zh: '如果一班车太挤，我可以等几分钟坐下一班。',
            },
          },
        ],
      },
      {
        id: 'efficient',
        label: { en: 'efficient', zh: '高效' },
        count: 6,
        accounts: [
          {
            personId: 'person004',
            quote: {
              en: 'For a cross-city trip, the metro saves me from sitting in road traffic.',
              zh: '横穿城市时，坐地铁不用困在道路车流里。',
            },
          },
          {
            personId: 'person007',
            quote: {
              en: 'I can read during the trip instead of concentrating on the road.',
              zh: '路上我可以看书，不必一直留意道路情况。',
            },
          },
        ],
      },
      {
        id: 'affordable',
        label: { en: 'affordable', zh: '实惠' },
        count: 4,
        accounts: [
          {
            personId: 'person006',
            quote: {
              en: 'The fare works for my everyday trip across the city.',
              zh: '日常跨城出行时，地铁票价在我能接受的范围内。',
            },
          },
          {
            personId: 'person003',
            quote: {
              en: 'I can make the trip without paying for fuel or parking.',
              zh: '出行时不用另外支付油费或停车费。',
            },
          },
        ],
      },
      {
        id: 'nearby-station',
        label: { en: 'nearby station', zh: '车站在附近' },
        count: 3,
        accounts: [
          {
            personId: 'person008',
            quote: {
              en: 'The closest station is a short walk from my apartment.',
              zh: '离我家最近的车站，走一小段路就能到。',
            },
          },
          {
            personId: 'person009',
            quote: {
              en: 'Having a station nearby means I do not need to ask for a ride.',
              zh: '附近有车站，我就不需要请别人开车送我。',
            },
          },
        ],
      },
      {
        id: 'transfers',
        label: { en: 'transfers', zh: '换乘' },
        count: 5,
        accounts: [
          {
            personId: 'person002',
            quote: {
              en: 'Changing lines takes effort, but it lets me reach more districts.',
              zh: '换乘需要花些精力，但这样能到达更多城区。',
            },
          },
          {
            personId: 'person006',
            quote: {
              en: 'I know which transfer to use when I travel across town.',
              zh: '横穿城区时，我知道该在哪里换乘。',
            },
          },
        ],
      },
      {
        id: 'safe',
        label: { en: 'safe', zh: '安心' },
        count: 4,
        accounts: [
          {
            personId: 'person004',
            quote: {
              en: 'The lit stations and regular staff make me comfortable travelling in the evening.',
              zh: '车站灯光充足，工作人员也常在，让我晚上出行更安心。',
            },
          },
          {
            personId: 'person007',
            quote: {
              en: 'I feel at ease knowing the station is staffed when I arrive late.',
              zh: '知道深夜到站时还有工作人员，我会觉得安心一些。',
            },
          },
        ],
      },
      {
        id: 'sheltered',
        label: { en: 'sheltered', zh: '遮风避雨' },
        count: 3,
        accounts: [
          {
            personId: 'person001',
            quote: {
              en: 'Most of the journey is underground, away from rain and traffic.',
              zh: '大部分行程都在地下，不受雨水和路面车流影响。',
            },
          },
          {
            personId: 'person005',
            quote: {
              en: 'The tunnels keep the ride separate from the busy roads.',
              zh: '隧道里的行程和繁忙的地面道路分开。',
            },
          },
        ],
      },
    ] satisfies SampleWord[],
  },
  {
    id: 'bus',
    label: { en: 'Bus', zh: '公交' },
    words: [
      {
        id: 'local',
        label: { en: 'local', zh: '贴近社区' },
        count: 8,
        accounts: [
          {
            personId: 'person003',
            quote: {
              en: 'The bus stops closer to the smaller streets where I run errands.',
              zh: '公交站离我办事的那些小街巷更近。',
            },
          },
          {
            personId: 'person008',
            quote: {
              en: 'I can take the bus from the neighbourhood road near my home.',
              zh: '我可以在家附近的社区道路上坐公交。',
            },
          },
          {
            personId: 'person009',
            quote: {
              en: 'The stop is close to the market I visit every week.',
              zh: '公交站离我每周都会去的市场很近。',
            },
          },
        ],
      },
      {
        id: 'flexible',
        label: { en: 'flexible', zh: '灵活' },
        count: 7,
        accounts: [
          {
            personId: 'person002',
            quote: {
              en: 'I can get off near the place I need, instead of walking back from a large station.',
              zh: '我可以在离目的地近的地方下车，不用再从大车站走一段。',
            },
          },
          {
            personId: 'person008',
            quote: {
              en: 'If my plans change, I can choose a different stop along the route.',
              zh: '如果计划有变化，我可以在路线上的其他站点下车。',
            },
          },
          {
            personId: 'person009',
            quote: {
              en: 'There are several routes I can take depending on where I need to go.',
              zh: '我可以根据目的地选择不同的公交线路。',
            },
          },
        ],
      },
      {
        id: 'scenic',
        label: { en: 'above-ground', zh: '地面出行' },
        count: 6,
        accounts: [
          {
            personId: 'person001',
            quote: {
              en: 'On the bus I can see the streets and notice how the neighbourhood changes.',
              zh: '坐公交时能看到街道，也能留意周围片区的变化。',
            },
          },
          {
            personId: 'person010',
            quote: {
              en: 'I like being able to see the city during the journey.',
              zh: '我喜欢在旅途中看到城市街景。',
            },
          },
          {
            personId: 'person011',
            quote: {
              en: 'The bus gives me a view of the streets that I miss underground.',
              zh: '坐公交能看到地铁里看不到的街道景象。',
            },
          },
        ],
      },
      {
        id: 'slow',
        label: { en: 'slow', zh: '较慢' },
        count: 5,
        accounts: [
          {
            personId: 'person001',
            quote: {
              en: 'Traffic can make the arrival time hard to predict, especially after work.',
              zh: '路上堵车时，到达时间就不太好预计，尤其是下班以后。',
            },
          },
          {
            personId: 'person010',
            quote: {
              en: 'The bus moves slowly when every road is busy.',
              zh: '道路繁忙的时候，公交车开得比较慢。',
            },
          },
          {
            personId: 'person011',
            quote: {
              en: 'I leave extra time because the bus can get caught in traffic.',
              zh: '我会多预留一些时间，因为公交车可能会遇到堵车。',
            },
          },
        ],
      },
      {
        id: 'accessible',
        label: { en: 'accessible', zh: '易接近' },
        count: 4,
        accounts: [
          {
            personId: 'person003',
            quote: {
              en: 'There is usually a stop within a short walk of the places I visit.',
              zh: '我常去的地方附近，通常走不远就能找到公交站。',
            },
          },
          {
            personId: 'person008',
            quote: {
              en: 'The stop near my home makes it easier to start the trip.',
              zh: '家附近的公交站让我出门更方便。',
            },
          },
          {
            personId: 'person009',
            quote: {
              en: 'I do not have to walk far to reach the bus on my usual route.',
              zh: '走平常那条路线时，我不用走很远就能到公交站。',
            },
          },
        ],
      },
      {
        id: 'affordable',
        label: { en: 'affordable', zh: '实惠' },
        count: 7,
        accounts: [
          {
            personId: 'person008',
            quote: {
              en: 'The bus fare makes it possible to take this route every day.',
              zh: '公交票价让我可以每天都坐这条线路。',
            },
          },
          {
            personId: 'person010',
            quote: {
              en: 'I can get around without paying for fuel or a parking space.',
              zh: '出门不用支付油费，也不用找地方停车。',
            },
          },
        ],
      },
      {
        id: 'familiar',
        label: { en: 'familiar', zh: '熟悉' },
        count: 6,
        accounts: [
          {
            personId: 'person009',
            quote: {
              en: 'I know the stops on my usual route and where I need to get off.',
              zh: '我熟悉常坐线路上的站点，也知道该在哪里下车。',
            },
          },
          {
            personId: 'person011',
            quote: {
              en: 'The route feels part of my neighbourhood routine.',
              zh: '这条线路已经成了我社区日常的一部分。',
            },
          },
        ],
      },
      {
        id: 'coverage',
        label: { en: 'coverage', zh: '线路覆盖' },
        count: 5,
        accounts: [
          {
            personId: 'person003',
            quote: {
              en: 'Several bus routes pass through the places I need to reach.',
              zh: '有几条公交线路会经过我需要去的地方。',
            },
          },
          {
            personId: 'person010',
            quote: {
              en: 'The bus reaches streets that are farther from the metro stations.',
              zh: '公交能到一些离地铁站更远的街道。',
            },
          },
        ],
      },
      {
        id: 'nearby-stops',
        label: { en: 'nearby stops', zh: '站点便利' },
        count: 4,
        accounts: [
          {
            personId: 'person008',
            quote: {
              en: 'I do not have to walk far from home to find a bus stop.',
              zh: '从家出发不用走很远就能到公交站。',
            },
          },
          {
            personId: 'person011',
            quote: {
              en: 'The stop is close to the shops where I run errands.',
              zh: '公交站离我平时办事的商店很近。',
            },
          },
        ],
      },
      {
        id: 'weather',
        label: { en: 'weather', zh: '受天气影响' },
        count: 3,
        accounts: [
          {
            personId: 'person001',
            quote: {
              en: 'Waiting outside is harder when it is hot or raining.',
              zh: '天气炎热或下雨时，在户外等车会更难受。',
            },
          },
          {
            personId: 'person009',
            quote: {
              en: 'I check the weather before deciding whether to take the bus.',
              zh: '决定坐公交前，我会先看看天气。',
            },
          },
        ],
      },
      {
        id: 'waiting',
        label: { en: 'waiting', zh: '等候' },
        count: 4,
        accounts: [
          {
            personId: 'person008',
            quote: {
              en: 'I sometimes wait longer than I expect when the bus is delayed.',
              zh: '公交晚点时，有时等候时间会比我预想的更久。',
            },
          },
          {
            personId: 'person010',
            quote: {
              en: 'I check the arrival time while I wait at the stop.',
              zh: '在站台等车时，我会查看车辆到站时间。',
            },
          },
        ],
      },
      {
        id: 'roadside',
        label: { en: 'roadside', zh: '沿路' },
        count: 3,
        accounts: [
          {
            personId: 'person009',
            quote: {
              en: 'The bus takes me past shops and streets along the way.',
              zh: '坐公交时，我会经过沿途的商店和街道。',
            },
          },
          {
            personId: 'person011',
            quote: {
              en: 'I notice more of the neighbourhood from the bus window.',
              zh: '透过公交车窗，我能看到更多社区景象。',
            },
          },
        ],
      },
    ] satisfies SampleWord[],
  },
  {
    id: 'car',
    label: { en: 'Car', zh: '汽车' },
    words: [
      {
        id: 'private',
        label: { en: 'private', zh: '私密' },
        count: 8,
        accounts: [
          {
            personId: 'person002',
            quote: {
              en: 'When my family drives, we can talk and keep our things with us.',
              zh: '家里开车出门时，我们可以一路聊天，也能把东西都放在车上。',
            },
          },
          {
            personId: 'person012',
            quote: {
              en: 'In the car, my family can travel together without sharing the space with strangers.',
              zh: '一家人坐在车里出行，不必和陌生人共用空间。',
            },
          },
          {
            personId: 'person013',
            quote: {
              en: 'I can keep my bags nearby and choose the music during the ride.',
              zh: '我可以把行李放在身边，也能自己选择路上听什么。',
            },
          },
        ],
      },
      {
        id: 'car-door-to-door',
        label: { en: 'door-to-door', zh: '点到点' },
        count: 7,
        accounts: [
          {
            personId: 'person001',
            quote: {
              en: 'A car can take me from home to the entrance, which helps when I have several stops.',
              zh: '开车可以从家直接到门口，要去好几个地方时会省事一些。',
            },
          },
          {
            personId: 'person012',
            quote: {
              en: 'I can drive directly to the building when I am carrying equipment.',
              zh: '带着设备的时候，我可以直接开车到楼前。',
            },
          },
          {
            personId: 'person013',
            quote: {
              en: 'It is easier to visit several places in one trip when I have the car.',
              zh: '有车的话，一趟行程里去好几个地方会更方便。',
            },
          },
        ],
      },
      {
        id: 'convenient',
        label: { en: 'convenient', zh: '方便' },
        count: 6,
        accounts: [
          {
            personId: 'person003',
            quote: {
              en: 'It is easier to carry supplies when I do not have to change between different vehicles.',
              zh: '不用换乘不同的交通工具，搬运货物会方便一些。',
            },
          },
          {
            personId: 'person012',
            quote: {
              en: 'We can decide when to leave without checking a route timetable.',
              zh: '不用查看线路时刻表，我们可以自己决定什么时候出发。',
            },
          },
          {
            personId: 'person013',
            quote: {
              en: 'Driving makes it simpler to bring groceries home.',
              zh: '开车回家时，带上采购的东西会简单一些。',
            },
          },
        ],
      },
      {
        id: 'costly',
        label: { en: 'costly', zh: '成本较高' },
        count: 5,
        accounts: [
          {
            personId: 'person002',
            quote: {
              en: 'Fuel, parking, and upkeep make driving an expensive choice for an ordinary day.',
              zh: '油费、停车费和保养加起来，让日常开车的成本不低。',
            },
          },
          {
            personId: 'person012',
            quote: {
              en: 'Parking fees add up when I drive into the city centre.',
              zh: '开车去市中心时，停车费累积起来也是一笔开销。',
            },
          },
          {
            personId: 'person013',
            quote: {
              en: 'The car is useful, but it costs more than taking public transport.',
              zh: '开车虽然有用，但花费比乘坐公共交通更多。',
            },
          },
        ],
      },
      {
        id: 'traffic',
        label: { en: 'traffic', zh: '道路拥堵' },
        count: 4,
        accounts: [
          {
            personId: 'person001',
            quote: {
              en: 'A short distance can take much longer when the roads are full.',
              zh: '道路拥堵的时候，距离不远也可能要开很久。',
            },
          },
          {
            personId: 'person012',
            quote: {
              en: 'The drive home is not always quick because traffic builds up after work.',
              zh: '下班后道路容易拥堵，所以开车回家不一定快。',
            },
          },
          {
            personId: 'person013',
            quote: {
              en: 'Some days I spend more time waiting in traffic than moving.',
              zh: '有些日子里，我在路上等车流的时间比行驶的时间还长。',
            },
          },
        ],
      },
      {
        id: 'comfortable',
        label: { en: 'comfortable', zh: '舒适' },
        count: 7,
        accounts: [
          {
            personId: 'person012',
            quote: {
              en: 'I can adjust the temperature and choose how quiet the ride is.',
              zh: '我可以调节车内温度，也能决定旅途中是否安静。',
            },
          },
          {
            personId: 'person013',
            quote: {
              en: 'There is room for my family to sit together during the trip.',
              zh: '出行时，家人可以坐在一起。',
            },
          },
        ],
      },
      {
        id: 'flexible',
        label: { en: 'flexible', zh: '灵活' },
        count: 6,
        accounts: [
          {
            personId: 'person001',
            quote: {
              en: 'I can leave when I am ready instead of following a timetable.',
              zh: '我可以准备好就出发，不必按照时刻表安排。',
            },
          },
          {
            personId: 'person012',
            quote: {
              en: 'It is easier to change plans when I have the car with me.',
              zh: '有车在身边时，临时调整计划会更方便。',
            },
          },
        ],
      },
      {
        id: 'family',
        label: { en: 'family', zh: '适合全家' },
        count: 5,
        accounts: [
          {
            personId: 'person002',
            quote: {
              en: 'We can bring the children and their things in one trip.',
              zh: '我们可以一趟带上孩子和他们的物品。',
            },
          },
          {
            personId: 'person013',
            quote: {
              en: 'Driving together is easier when we are carrying shopping bags.',
              zh: '需要带很多购物袋时，全家一起开车更方便。',
            },
          },
        ],
      },
      {
        id: 'parking',
        label: { en: 'parking', zh: '停车' },
        count: 3,
        accounts: [
          {
            personId: 'person012',
            quote: {
              en: 'Finding a space near the destination can take longer than expected.',
              zh: '在目的地附近找车位，花的时间有时会比预想更久。',
            },
          },
          {
            personId: 'person013',
            quote: {
              en: 'Parking is the part of driving that causes me the most stress.',
              zh: '开车时最让我有压力的部分是停车。',
            },
          },
        ],
      },
      {
        id: 'independent',
        label: { en: 'independent', zh: '自主' },
        count: 4,
        accounts: [
          {
            personId: 'person003',
            quote: {
              en: 'I can bring the equipment I need without carrying it between stops.',
              zh: '我可以带上需要的设备，不用在不同站点之间搬来搬去。',
            },
          },
          {
            personId: 'person001',
            quote: {
              en: 'I choose the route and can stop when the trip calls for it.',
              zh: '路线由我决定，途中需要时也可以随时停下。',
            },
          },
        ],
      },
      {
        id: 'carrying',
        label: { en: 'carrying', zh: '方便携物' },
        count: 5,
        accounts: [
          {
            personId: 'person002',
            quote: {
              en: 'There is space for the bags and materials I need to bring.',
              zh: '车里有空间放我需要带的行李和材料。',
            },
          },
          {
            personId: 'person013',
            quote: {
              en: 'I can carry heavier things without taking them between stops.',
              zh: '搬较重的东西时，不用在不同站点之间一路提着。',
            },
          },
        ],
      },
      {
        id: 'long-trips',
        label: { en: 'long trips', zh: '长途出行' },
        count: 4,
        accounts: [
          {
            personId: 'person012',
            quote: {
              en: 'For a trip across the region, having a seat and storage makes it easier.',
              zh: '跨区出行时，有座位和储物空间会轻松一些。',
            },
          },
          {
            personId: 'person001',
            quote: {
              en: 'The car helps when I need to travel beyond the metro network.',
              zh: '需要去地铁网络之外的地方时，开车会方便一些。',
            },
          },
        ],
      },
    ] satisfies SampleWord[],
  },
  {
    id: 'plane',
    label: { en: 'Plane', zh: '飞机' },
    words: [
      {
        id: 'fast',
        label: { en: 'fast', zh: '快速' },
        count: 9,
        accounts: [
          {
            personId: 'person001',
            quote: {
              en: 'For a long distance, the flight is much quicker than travelling overland.',
              zh: '距离较远时，坐飞机比陆路出行快得多。',
            },
          },
          {
            personId: 'person004',
            quote: {
              en: 'Flying saves time when I need to reach another city.',
              zh: '需要去另一个城市时，坐飞机能节省时间。',
            },
          },
        ],
      },
      {
        id: 'long-distance',
        label: { en: 'long-distance', zh: '长距离' },
        count: 8,
        accounts: [
          {
            personId: 'person002',
            quote: {
              en: 'A plane makes a journey across the country possible in one day.',
              zh: '坐飞机可以在一天内完成跨国行程。',
            },
          },
          {
            personId: 'person007',
            quote: {
              en: 'It is the practical choice when the destination is far away.',
              zh: '目的地很远时，坐飞机是更实际的选择。',
            },
          },
        ],
      },
      {
        id: 'expensive',
        label: { en: 'expensive', zh: '费用较高' },
        count: 7,
        accounts: [
          {
            personId: 'person003',
            quote: {
              en: 'Tickets and the journey to the airport add to the cost.',
              zh: '机票和往返机场的交通都会增加出行费用。',
            },
          },
          {
            personId: 'person012',
            quote: {
              en: 'I compare prices carefully before booking a flight.',
              zh: '预订机票前，我会仔细比较价格。',
            },
          },
        ],
      },
      {
        id: 'airport',
        label: { en: 'airport', zh: '机场' },
        count: 6,
        accounts: [
          {
            personId: 'person006',
            quote: {
              en: 'Getting to the airport is part of the journey I have to plan.',
              zh: '去机场也是行程的一部分，需要提前安排。',
            },
          },
          {
            personId: 'person009',
            quote: {
              en: 'The airport is outside the city, so I allow time for the transfer.',
              zh: '机场在城区之外，所以我会预留接驳时间。',
            },
          },
        ],
      },
      {
        id: 'planned',
        label: { en: 'planned', zh: '提前规划' },
        count: 5,
        accounts: [
          {
            personId: 'person004',
            quote: {
              en: 'I need to book ahead and arrive early for the flight.',
              zh: '坐飞机需要提前订票，也要早点到机场。',
            },
          },
          {
            personId: 'person008',
            quote: {
              en: 'I organize the airport transfer before the day of travel.',
              zh: '出发前一天，我会先安排好去机场的交通。',
            },
          },
        ],
      },
      {
        id: 'comfortable',
        label: { en: 'comfortable', zh: '舒适' },
        count: 4,
        accounts: [
          {
            personId: 'person010',
            quote: {
              en: 'A seat for the whole flight makes a long trip easier.',
              zh: '长途飞行全程有座位，会轻松一些。',
            },
          },
          {
            personId: 'person012',
            quote: {
              en: 'I can rest during the flight instead of changing vehicles.',
              zh: '飞行途中可以休息，不用中途换乘。',
            },
          },
        ],
      },
      {
        id: 'luggage',
        label: { en: 'luggage', zh: '行李' },
        count: 4,
        accounts: [
          {
            personId: 'person002',
            quote: {
              en: 'I have to think about luggage limits when I pack.',
              zh: '打包行李时，我需要考虑行李重量限制。',
            },
          },
          {
            personId: 'person013',
            quote: {
              en: 'Collecting bags after landing adds another step to the trip.',
              zh: '落地后还要取行李，这是行程中的另一个环节。',
            },
          },
        ],
      },
      {
        id: 'security',
        label: { en: 'security', zh: '安检' },
        count: 3,
        accounts: [
          {
            personId: 'person005',
            quote: {
              en: 'I leave extra time for the security check at the airport.',
              zh: '我会为机场安检多预留一些时间。',
            },
          },
          {
            personId: 'person007',
            quote: {
              en: 'The airport process is more involved than boarding a train.',
              zh: '机场的乘机流程比上火车更复杂。',
            },
          },
        ],
      },
      {
        id: 'connecting',
        label: { en: 'connecting', zh: '中转' },
        count: 5,
        accounts: [
          {
            personId: 'person003',
            quote: {
              en: 'Some destinations need a connecting flight and a longer wait.',
              zh: '去一些目的地需要转机，也要等更久。',
            },
          },
          {
            personId: 'person011',
            quote: {
              en: 'I check the connection time before choosing a route.',
              zh: '选择航线前，我会先确认中转时间。',
            },
          },
        ],
      },
      {
        id: 'delayed',
        label: { en: 'delayed', zh: '延误' },
        count: 4,
        accounts: [
          {
            personId: 'person001',
            quote: {
              en: 'A delay can change the plans I made for the rest of the day.',
              zh: '航班延误可能会打乱我当天后续的安排。',
            },
          },
          {
            personId: 'person010',
            quote: {
              en: 'I keep checking for updates when the departure time changes.',
              zh: '起飞时间有变化时，我会一直查看最新通知。',
            },
          },
        ],
      },
      {
        id: 'far-reaching',
        label: { en: 'far-reaching', zh: '覆盖广' },
        count: 3,
        accounts: [
          {
            personId: 'person006',
            quote: {
              en: 'A flight connects me to places I could not reach by train in one day.',
              zh: '坐飞机能让我抵达一天内无法乘火车到达的地方。',
            },
          },
          {
            personId: 'person008',
            quote: {
              en: 'The route network gives me more options for distant trips.',
              zh: '航线网络让我远途出行时有更多选择。',
            },
          },
        ],
      },
      {
        id: 'scheduled',
        label: { en: 'scheduled', zh: '按时刻出发' },
        count: 4,
        accounts: [
          {
            personId: 'person009',
            quote: {
              en: 'I plan the day around the departure and arrival times.',
              zh: '我会根据起飞和到达时间来安排当天的行程。',
            },
          },
          {
            personId: 'person011',
            quote: {
              en: 'The timetable decides when I need to leave for the airport.',
              zh: '航班时刻决定了我什么时候要出发去机场。',
            },
          },
        ],
      },
    ] satisfies SampleWord[],
  },
  {
    id: 'ebike',
    label: { en: 'E-bike', zh: '电动自行车' },
    words: [
      {
        id: 'flexible',
        label: { en: 'flexible', zh: '灵活' },
        count: 8,
        accounts: [
          {
            personId: 'person008',
            quote: {
              en: 'I can take a smaller street if the main road is busy.',
              zh: '主路车多时，我可以改走更小的街道。',
            },
          },
          {
            personId: 'person010',
            quote: {
              en: 'I choose the route that brings me closest to the entrance.',
              zh: '我可以选择一条最接近目的地入口的路线。',
            },
          },
        ],
      },
      {
        id: 'active',
        label: { en: 'active', zh: '骑行' },
        count: 7,
        accounts: [
          {
            personId: 'person001',
            quote: {
              en: 'Riding lets me feel the air and notice the streets around me.',
              zh: '骑行时能感受到空气，也能留意身边的街道。',
            },
          },
          {
            personId: 'person011',
            quote: {
              en: 'I like being outdoors instead of travelling underground.',
              zh: '比起在地下出行，我更喜欢待在户外。',
            },
          },
        ],
      },
      {
        id: 'convenient',
        label: { en: 'convenient', zh: '方便' },
        count: 6,
        accounts: [
          {
            personId: 'person003',
            quote: {
              en: 'I can leave when I am ready and park close to where I am going.',
              zh: '准备好就能出发，也可以停在离目的地近的地方。',
            },
          },
          {
            personId: 'person009',
            quote: {
              en: 'It works well for short trips around my neighbourhood.',
              zh: '在社区附近短途出行时，电动自行车很好用。',
            },
          },
        ],
      },
      {
        id: 'affordable',
        label: { en: 'affordable', zh: '实惠' },
        count: 5,
        accounts: [
          {
            personId: 'person008',
            quote: {
              en: 'The daily cost is lower than using a car for nearby trips.',
              zh: '附近短途出行时，日常花费比开车低。',
            },
          },
          {
            personId: 'person010',
            quote: {
              en: 'I do not pay a fare each time I ride to work.',
              zh: '骑车上班不用每次都支付车费。',
            },
          },
        ],
      },
      {
        id: 'exposed',
        label: { en: 'exposed', zh: '受天气影响' },
        count: 5,
        accounts: [
          {
            personId: 'person001',
            quote: {
              en: 'Rain makes the ride less comfortable, even on a short trip.',
              zh: '即使路程很短，下雨也会让骑行不太舒服。',
            },
          },
          {
            personId: 'person009',
            quote: {
              en: 'I check the weather before deciding whether to ride.',
              zh: '决定骑行前，我会先看看天气。',
            },
          },
        ],
      },
      {
        id: 'range',
        label: { en: 'range', zh: '续航' },
        count: 4,
        accounts: [
          {
            personId: 'person008',
            quote: {
              en: 'I think about the remaining battery before a longer ride.',
              zh: '骑行距离较远时，我会留意剩余电量。',
            },
          },
          {
            personId: 'person011',
            quote: {
              en: 'The battery range affects which places I can reach.',
              zh: '电池续航会影响我能到达哪些地方。',
            },
          },
        ],
      },
      {
        id: 'charging',
        label: { en: 'charging', zh: '充电' },
        count: 3,
        accounts: [
          {
            personId: 'person010',
            quote: {
              en: 'I charge the battery overnight so it is ready the next day.',
              zh: '我会在晚上给电池充电，方便第二天使用。',
            },
          },
          {
            personId: 'person012',
            quote: {
              en: 'Finding a safe place to charge is important where I live.',
              zh: '在我住的地方，找到安全的充电位置很重要。',
            },
          },
        ],
      },
      {
        id: 'parking',
        label: { en: 'parking', zh: '停放' },
        count: 5,
        accounts: [
          {
            personId: 'person003',
            quote: {
              en: 'It is easier to find a place for the bike than for a car.',
              zh: '和汽车相比，电动自行车更容易找到地方停放。',
            },
          },
          {
            personId: 'person013',
            quote: {
              en: 'I can park near the shop without looking for a large car park.',
              zh: '在商店附近停车时，不需要专门找大型停车场。',
            },
          },
        ],
      },
      {
        id: 'independent',
        label: { en: 'independent', zh: '自主' },
        count: 6,
        accounts: [
          {
            personId: 'person002',
            quote: {
              en: 'I do not need to wait for a bus or match a train schedule.',
              zh: '我不用等公交，也不必配合列车时刻表出行。',
            },
          },
          {
            personId: 'person011',
            quote: {
              en: 'I decide when to leave and where to stop along the way.',
              zh: '我可以自己决定什么时候出发，途中在哪里停下。',
            },
          },
        ],
      },
      {
        id: 'weather',
        label: { en: 'weather', zh: '天气' },
        count: 4,
        accounts: [
          {
            personId: 'person001',
            quote: {
              en: 'Hot afternoons can make the ride tiring.',
              zh: '炎热的下午骑车会让人觉得累。',
            },
          },
          {
            personId: 'person010',
            quote: {
              en: 'I choose another way to travel when heavy rain is forecast.',
              zh: '预报有大雨时，我会选择其他出行方式。',
            },
          },
        ],
      },
      {
        id: 'hills',
        label: { en: 'hills', zh: '坡道' },
        count: 3,
        accounts: [
          {
            personId: 'person009',
            quote: {
              en: 'Steep streets can make the route harder than it looks on a map.',
              zh: '陡坡会让路线比地图上看起来更难骑。',
            },
          },
          {
            personId: 'person013',
            quote: {
              en: 'The motor helps on the uphill parts of my journey.',
              zh: '上坡时，电机能让我的行程轻松一些。',
            },
          },
        ],
      },
      {
        id: 'quick',
        label: { en: 'quick', zh: '快捷' },
        count: 4,
        accounts: [
          {
            personId: 'person008',
            quote: {
              en: 'For short distances, I can get there without a long wait.',
              zh: '距离不远时，我不用等很久就能到达。',
            },
          },
          {
            personId: 'person012',
            quote: {
              en: 'I can avoid the traffic queue on some local streets.',
              zh: '在一些社区道路上，我可以避开排队的车流。',
            },
          },
        ],
      },
    ] satisfies SampleWord[],
  },
] as const;
