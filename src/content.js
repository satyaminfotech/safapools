export const services=[
 ['pool-construction','Outdoor pool construction','439040','Plan a pool around the footprint, access and levels of your site.','What footprint do you have in mind?','How can the construction team access the site?','hero'],
 ['prefabricated-pools','Prefabricated pools','477382','Explore a ready-formed shell and the access needed for delivery.','What size shell are you considering?','Describe delivery and lifting access.','plunge'],
 ['pool-care','Pool cleaning & maintenance','812903','Arrange a one-time clean or plan regular care for an existing pool.','Approximate pool size','Describe the current pool condition.','lap'],
 ['landscape-design','Landscape design','813020','Connect planting, shade and paths with the way you use your garden.','Which areas need design?','How do you use the outdoor space?','plunge'],
 ['irrigation','Irrigation systems','422040','Discuss water coverage and irrigation construction or repairs.','Which areas need water coverage?','Describe your existing water supply.','hero']
];
export const faq=[
  [
    "Do I need exact pool dimensions?",
    "Approximate length and width are enough to start. If you know the depth, include it. Mention which measurements are estimates so the team knows what may need checking on site."
  ],
  [
    "Which photos should I send?",
    "Start with one wide photo of the pool or garden and one close-up of the area needing attention. For installation enquiries, a photo of the route from the street to the proposed pool location is especially useful."
  ],
  [
    "Can I request a one-time clean?",
    "Yes. Select “One-time cleaning” and describe the condition of the water, walls and surrounding area. Mention visible debris or waterline buildup so the team can review the scope."
  ],
  [
    "Can I arrange recurring pool care?",
    "Choose “Recurring maintenance” and share your preferred visit frequency, property access arrangements and the best way to reach you. The team will discuss a suitable schedule with you."
  ],
  [
    "What if my pool has been unused for a while?",
    "Tell us roughly how long it has been unused and what you can see from the pool edge. A recent photo helps the team decide what needs assessing before proposing the work."
  ],
  [
    "How do I choose between a custom and a prefabricated pool?",
    "Start with the space available, the shape you want and the route into the property. A custom pool can be planned around the site. A prefabricated shell also needs a suitable delivery and lifting route."
  ],
  [
    "What if the side entrance to my villa is narrow?",
    "Share the approximate width at the narrowest point and a photo showing gates, turns or overhead obstructions. The team can review access before discussing installation options."
  ],
  [
    "Can landscape and irrigation be discussed together?",
    "Yes. Show us the planted areas, paths and places where you want shade or seating. Point out dry patches or uneven watering so layout and water coverage can be considered together."
  ],
  [
    "Can I send my 3D Studio choices with the enquiry?",
    "Yes. Select your finishes and viewpoint, then choose “Use this design in my enquiry.” You can review your selection alongside the brief before sending it."
  ],
  [
    "What happens after I request a quotation?",
    "Safa reviews the brief and contacts you for any missing details. If a visit is needed, the team agrees a date with you. A proposal follows once the scope is sufficiently clear."
  ]
];
export const sections=['Opening view','Services','Pool care','Pool construction','Design studio','Landscape','Design gallery','Process','About Safa','Questions','Request a quote','Contact'];
export const initial={locale:'en',headline:'Swimming pools & landscape design in Doha.',intro:'Pool construction, landscape design and ongoing care for outdoor spaces across Qatar.',phone:'+974 4002 6400',mobiles:['+974 3384 0117','+974 5090 3117'],emails:['info@safapoolsqa.com','sales@safapoolsqa.com','accounts@safapoolsqa.com'],address:'First Floor, Office No. 2, Building No. 215, Street 2, Zone 57, Al Kassarat Street, Industrial Area, Doha, Qatar',hero:'hero',mobileHero:'hero',slides:['hero','plunge','lap'],sections:[...sections],hidden:[],scene:'Shaded courtyard',pool:{aqua:'Aqua mosaic',slate:'Deep slate'},deck:{limestone:'Limestone',travertine:'Travertine'},view:{garden:'Garden view',terrace:'Terrace view',overhead:'Overhead view'},version:'courtyard-1',faqs:faq,confirmation:'Your enquiry is with the Safa team.'};
export const images={hero:'Shaded courtyard',plunge:'Compact plunge pool',lap:'Garden lap pool'};
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const imagePath=k=>'/media/'+(Object.hasOwn(images,k)?k:'hero')+'.webp';
export const sceneImage=s=>'/media/scene-'+[s.pool,s.deck,s.view].join('-')+'.webp';
