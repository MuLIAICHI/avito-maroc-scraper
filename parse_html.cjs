const fs = require('fs');
const cheerio = require('cheerio');
const html = fs.readFileSync('page.html', 'utf8');
const $ = cheerio.load(html);

console.log('Title:', $('title').text());

const nextDataStr = $('#__NEXT_DATA__').html();
if (nextDataStr) {
    console.log('__NEXT_DATA__ len:', nextDataStr.length);
    const data = JSON.parse(nextDataStr);
    console.log('Props keys:', Object.keys(data.props));
    
    // see if initial state exists
    const state = data?.props?.pageProps?.initialReduxState || data?.props?.pageProps?.apolloState || data?.props?.pageProps;
    if (state) {
        console.log('State extracted');
        fs.writeFileSync('next_data.json', JSON.stringify(state, null, 2));
    } else {
        fs.writeFileSync('next_data.json', JSON.stringify(data, null, 2));
    }
} else {
    console.log('NO __NEXT_DATA__ FOUND');
    fs.writeFileSync('body.html', $('body').html());
}
