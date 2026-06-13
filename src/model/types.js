/**
 * @typedef {Object} Video
 * @property {string} id      YouTube video ID
 * @property {string} title
 */

/**
 * @typedef {Object} Technique
 * @property {number} id
 * @property {string} videoId
 * @property {string} name
 * @property {number} start   sekundy (może być float)
 * @property {number} end     sekundy (może być float)
 * @property {number} thumb   sekunda, z której pochodzi miniatura
 */

/**
 * @typedef {Object} Group
 * @property {string}   name
 * @property {number[]} techs   id technik w kolejności odtwarzania
 */

/**
 * @typedef {Object} Section
 * @property {string}  name
 * @property {Group[]} groups
 */

/**
 * @typedef {Object} Sequence
 * @property {string}    name
 * @property {Section[]} sections
 */
