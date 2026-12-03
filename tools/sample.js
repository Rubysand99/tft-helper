const part = (id, name) => ({ apiName: 'TFT_Item_' + id, name, desc: '', effects: {}, composition: [] });
module.exports = {
  items: [
    part('BFSword', 'Kiếm'), part('RecurveBow', 'Cung'),
    { apiName: 'TFT_Item_Test', name: 'Đồ ghép', desc: '', effects: {}, composition: ['TFT_Item_BFSword', 'TFT_Item_RecurveBow'] },
    { apiName: 'TFT2_Augment_A', name: 'Lõi A', desc: 'Nhận @HP*100@% máu', effects: { HP: 0.25 }, tags: ['{ce1fd21c}'], composition: [] }
  ],
  setData: [
    { number: 1, mutator: 'TFTSet1', champions: [{}], traits: [] },
    {
      number: 2, mutator: 'TFTSet2',
      champions: [{
        name: 'Tướng A', cost: 1, traits: ['Hộ Vệ'], stats: { hp: 500 },
        ability: { name: 'Chiêu', desc: 'Gây <magicDamage>@Damage@</magicDamage> sát thương phép', variables: [{ name: 'Damage', value: [0, 100, 150, 225, 0, 0, 0] }] }
      }],
      traits: [{
        name: 'Hộ Vệ', desc: 'Tăng giáp.\\r\\n<row>(@MinUnits@) +@Armor@ Giáp</row><row>(@MinUnits@) +@Armor@ Giáp</row>',
        effects: [{ minUnits: 2, variables: { Armor: 20 } }, { minUnits: 4, variables: { Armor: 40 } }]
      }]
    }
  ]
};
