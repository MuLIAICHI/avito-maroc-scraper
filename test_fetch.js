import fs from 'fs/promises';

async function test() {
    try {
        const res = await fetch('https://www.avito.ma/fr/rabat/voitures_d_occasion/Seat_Ibiza_Diesel_Manuelle_2016_D%C3%A9douan%C3%A9_2020_57807148.htm', {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            }
        });
        console.log('Status:', res.status);
        const text = await res.text();
        await fs.writeFile('page.html', text);
        console.log('Saved page.html, Length:', text.length);
    } catch (e) {
        console.error(e);
    }
}

test();
