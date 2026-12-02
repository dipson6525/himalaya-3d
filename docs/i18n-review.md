# Nepali translation review

Owner: Dipson Gurung · Related FR: FR9 · Issue #27

All Nepali strings below were **machine-drafted** and must be checked by a native speaker
before the final presentation. When a string is reviewed, change its status to "Reviewed",
add the reviewer's name, and fix `app/src/i18n/ne.json` if needed.

| Key | English | Nepali (draft) | Status | Reviewer |
| --- | --- | --- | --- | --- |
| `app.title` | Himalaya 3D | हिमालय ३डी | Needs review | |
| `app.tagline` | Explore and plan Nepal's trekking routes in 3D | नेपालका पदयात्रा मार्गहरू ३डीमा हेर्नुहोस् र योजना बनाउनुहोस् | Needs review | |
| `globe.label` | 3D globe | ३डी ग्लोब | Needs review | |
| `globe.noToken` | No Cesium ion token configured: … | Cesium ion टोकन मिलाइएको छैन: … | Needs review | |
| `credits.osm` | © OpenStreetMap contributors | © OpenStreetMap contributors (kept in English) | Needs review: does the OSMF Attribution Guideline allow a Nepali wording? (TODO(team): verify) | |
| `routes.loading` | Loading treks… | पदयात्राहरू लोड हुँदैछन्… | Needs review | |
| `routes.none` | No trek data yet. Route files are added by the data-prep pipeline (issues #9–#12). | अहिलेसम्म पदयात्राको डाटा छैन। … | Needs review | |
| `routes.error` | Could not load the trek data. … | पदयात्राको डाटा लोड गर्न सकिएन। … | Needs review | |
| `routes.showing` | Showing {name}: {count} overnight stops. Click a marker for details. | {name} देखाइँदैछ: {count} वटा रात बस्ने ठाउँ। … | Needs review (keep {name} and {count}) | |
| `stop.altitude` | Altitude | उचाइ | Needs review | |
| `stop.source` | Altitude source | उचाइको स्रोत | Needs review | |
| `stop.day` | Arrive on day | पुग्ने दिन | Needs review | |
| `tabs.label` | Side panel sections | साइड प्यानलका खण्डहरू | Needs review | |
| `tabs.trek` | Trek | पदयात्रा | Needs review | |
| `tabs.plan` | Plan | योजना | Needs review | |
| `tabs.layers` | Layers | तहहरू | Needs review: is "लेयरहरू" clearer for map layers? | |
| `trek.choose` | Choose a trek | पदयात्रा छान्नुहोस् | Needs review | |
| `stops.heading` | Overnight stops | रात बस्ने ठाउँहरू | Needs review | |
| `stops.item` | Day {day} · {name} · {altitude} m | दिन {day} · {name} · {altitude} मि. | Needs review (keep {day}, {name}, {altitude}; is "मि." the right abbreviation for metres?) | |
| `plan.disclaimerTitle` | Not medical advice | चिकित्सा सल्लाह होइन | Needs review (safety wording — high priority) | |
| `plan.noTrek` | No trek is loaded yet. See the Trek tab. | अहिले कुनै पदयात्रा लोड भएको छैन। पदयात्रा ट्याब हेर्नुहोस्। | Needs review | |
| `plan.heading` | Your itinerary | तपाईंको यात्रा-तालिका | Needs review | |
| `plan.intro` | Choose where you sleep each night. The check updates at once. The Trek tab and the map keep the trek's own days. | हरेक रात कहाँ सुत्ने छान्नुहोस्। जाँच तुरुन्तै अद्यावधिक हुन्छ। पदयात्रा ट्याब र नक्सामा पदयात्राकै दिनहरू रहन्छन्। | Needs review | |
| `plan.noWarnings` | No warnings from the two checks below. That does not mean the plan is safe for you. | तलका दुई जाँचबाट कुनै चेतावनी छैन। यसको अर्थ योजना तपाईंका लागि सुरक्षित छ भन्ने होइन। | Needs review (safety wording — high priority) | |
| `plan.warningCount` | Warnings: {count}. Days with a warning: {days}. | चेतावनी: {count}। चेतावनी भएका दिन: {days}। | Needs review | |
| `plan.warning` | Warning: | चेतावनी: | Needs review | |
| `plan.tooFast` | Sleeps {gain} m higher than the night before. Above {threshold} m, the guidance is at most {maxGain} m higher per night. | अघिल्लो रातभन्दा {gain} मि. माथि सुतिँदैछ। {threshold} मि. माथि, प्रति रात बढीमा {maxGain} मि. मात्र माथि सुत्ने मार्गदर्शन छ। | Needs review (safety wording — high priority) | |
| `plan.restDayNeeded` | {nights} nights in a row sleeping higher than the night before, above {threshold} m. This check asks for a rest day after {maxNights} such nights. | {threshold} मि. माथि लगातार {nights} रात हरेक रात अघिल्लो रातभन्दा माथि सुतिँदैछ। यो जाँचले यस्ता {maxNights} रातपछि एक विश्राम दिन माग्छ। | Needs review (safety wording — high priority) | |
| `plan.sleepAt` | Day {day}: sleep at | दिन {day}: सुत्ने ठाउँ | Needs review | |
| `plan.stopOption` | {name} ({altitude} m) | {name} ({altitude} मि.) | Needs review | |
| `plan.up` | Up | माथि | Needs review | |
| `plan.down` | Down | तल | Needs review | |
| `plan.rest` | Rest day | विश्राम दिन | Needs review | |
| `plan.remove` | Remove | हटाउनुहोस् | Needs review | |
| `plan.moveUp` | Move day {day} up | दिन {day} माथि सार्नुहोस् | Needs review | |
| `plan.moveDown` | Move day {day} down | दिन {day} तल सार्नुहोस् | Needs review | |
| `plan.addRest` | Add a rest day after day {day} | दिन {day} पछि विश्राम दिन थप्नुहोस् | Needs review | |
| `plan.removeDay` | Remove day {day} | दिन {day} हटाउनुहोस् | Needs review | |
| `plan.addDay` | Add a day at the end | अन्त्यमा एक दिन थप्नुहोस् | Needs review | |
| `plan.reset` | Reset to the trek's own plan | पदयात्राकै योजनामा फर्काउनुहोस् | Needs review | |
| `plan.rules` | The two checks look only at nights above {threshold} m: sleeping at most {maxGain} m higher than the night before, and a rest day after {maxNights} nights in a row of sleeping higher. The first night is not checked, because there is no night before it to compare with. Based on the Wilderness Medical Society guidelines (Luks et al., 2019 and 2024), which ask for a rest day every 3 to 4 days. | दुई जाँचले {threshold} मि. माथिका रात मात्र हेर्छन्: अघिल्लो रातभन्दा बढीमा {maxGain} मि. माथि सुत्ने, र लगातार {maxNights} रात अघिल्लो रातभन्दा माथि सुतेपछि एक विश्राम दिन। पहिलो रात जाँचिँदैन, किनभने तुलना गर्न त्यसअघिको रात छैन। Wilderness Medical Society का मार्गदर्शन (Luks र अन्य, २०१९ र २०२४) मा आधारित, जसले हरेक ३ देखि ४ दिनमा एक विश्राम दिन भन्छ। | Needs review (safety wording — high priority) | |
| `stops.hint` | Choose a day to highlight the trail walked that day. | त्यस दिन हिँडिने बाटो नक्सामा देखाउन दिन छान्नुहोस्। | Needs review | |
| `stops.stageLength` | {km} km along the trail from the previous stop | अघिल्लो बिसौनीबाट बाटो हुँदै {km} कि.मि. | Needs review (keep {km}) | |
| `fly.play` | Play flythrough | उडान दृश्य चलाउनुहोस् | Needs review | |
| `fly.resume` | Resume flythrough | उडान दृश्य जारी राख्नुहोस् | Needs review | |
| `fly.pause` | Pause flythrough | उडान दृश्य रोक्नुहोस् | Needs review | |
| `fly.preparing` | Preparing flythrough… | उडान दृश्य तयार हुँदैछ… | Needs review | |
| `fly.error` | The flythrough could not start. Press the button to try again. | उडान दृश्य सुरु हुन सकेन। फेरि प्रयास गर्न बटन थिच्नुहोस्। | Needs review | |
| `fly.speed` | Speed | गति | Needs review | |
| `fly.speedOption` | {speed}× | {speed}× | Needs review (keep {speed}) | |
| `fly.jumpLabel` | Jump to the start of a day | कुनै दिनको सुरुमा जानुहोस् | Needs review (group label above the "Day N" buttons) | |
| `fly.jumpTo` | Jump to the start of day {day} | दिन {day} को सुरुमा जानुहोस् | Needs review (keep {day}; the screen-reader name of each "Day N" button) | |
| `fly.day` | Day {day} | दिन {day} | Needs review (keep {day}) | |
| `profile.heading` | Elevation profile | उचाइ प्रोफाइल | Needs review | |
| `profile.show` | Show profile | प्रोफाइल देखाउनुहोस् | Needs review | |
| `profile.hide` | Hide profile | प्रोफाइल लुकाउनुहोस् | Needs review | |
| `profile.loading` | Sampling the terrain along the trail… | बाटोभरिको भू-सतहको उचाइ लिइँदैछ… | Needs review | |
| `profile.error` | Could not load the terrain heights for this trek. | यस पदयात्राको भू-सतहको उचाइ लोड गर्न सकिएन। | Needs review | |
| `profile.noTerrain` | No terrain without a Cesium ion token, so there is no elevation profile. | Cesium ion टोकन बिना भू-सतह छैन, त्यसैले उचाइ प्रोफाइल छैन। | Needs review | |
| `profile.stats` | Total ascent {ascent} m · Total descent {descent} m · Highest terrain point {highest} m at {at} km | जम्मा चढाइ {ascent} मि. · जम्मा ओरालो {descent} मि. · भू-सतहको सबैभन्दा अग्लो बिन्दु … | Needs review (keep all four placeholders) | |
| `profile.chartLabel` | Elevation profile of {name}: {length} km long, highest terrain point {highest} m. | {name} को उचाइ प्रोफाइल: … | Needs review (screen-reader summary of the chart) | |
| `profile.source` | Terrain heights from Cesium World Terrain, above the WGS84 ellipsoid, every 50 m; the totals follow the trek stop to stop. … | भू-सतहको उचाइ Cesium World Terrain बाट, … | Needs review (accuracy note: high priority) | |
| `profile.axisDistance` | Distance along the trail (km) | बाटोमा दूरी (कि.मि.) | Needs review | |
| `profile.axisHeight` | Terrain height (m) | भू-सतहको उचाइ (मि.) | Needs review | |
| `profile.stopTooltip` | Day {day} · {name} · cited altitude {altitude} m | दिन {day} · {name} · उद्धृत उचाइ {altitude} मि. | Needs review (keep {day}, {name}, {altitude}) | |
| `profile.retry` | Try again | फेरि प्रयास गर्नुहोस् | Needs review | |
| `profile.tooltipDistance` | {km} km | {km} कि.मि. | Needs review (keep {km}) | |
| `profile.axisHeightDatum` | above WGS84 ellipsoid | WGS84 एलिप्सोइडमाथि | Needs review (second line of the height axis) | |
| `profile.heightTooltip` | Terrain {height} m | भू-सतह {height} मि. | Needs review (keep {height}) | |
| `layers.comingSoon` | Live earthquake and weather layers arrive with issues #25 and #26. | भूकम्प र मौसमका प्रत्यक्ष तहहरू इस्यु #२५ र #२६ मा आउँछन्। | Needs review | |
| `disclaimer.medical` | Safety information in this app is general guidance only, not medical advice. … | यस एपको सुरक्षा जानकारी सामान्य मार्गदर्शन मात्र हो, चिकित्सा सल्लाह होइन। … | Needs review (safety wording — high priority) | |

Full text of each string is in `app/src/i18n/en.json` and `app/src/i18n/ne.json`.
