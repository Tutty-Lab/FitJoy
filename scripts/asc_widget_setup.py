"""Register the two bundle identifiers and enable their App Groups capability.

The public API cannot create/assign the shared App Group itself. That association
must be completed in Apple Developer before profiles can carry the entitlement.
"""
from ios_ci_signing import api, token, BUNDLE


def setup():
    auth = token()
    for identifier, name in [(BUNDLE, 'FitJoy'), (BUNDLE + '.streak', 'FitJoy Streak')]:
        found = api('GET', f'/bundleIds?filter[identifier]={identifier}&filter[platform]=IOS', auth)['data']
        exact = [item for item in found if item['attributes']['identifier'] == identifier]
        if exact:
            bundle = exact[0]
        else:
            bundle = api('POST', '/bundleIds', auth, {'data': {
                'type': 'bundleIds', 'attributes': {'identifier': identifier, 'name': name, 'platform': 'IOS'},
            }})['data']
        capabilities = api('GET', f'/bundleIds/{bundle["id"]}/bundleIdCapabilities', auth)['data']
        if not any(item['attributes']['capabilityType'] == 'APP_GROUPS' for item in capabilities):
            api('POST', '/bundleIdCapabilities', auth, {'data': {
                'type': 'bundleIdCapabilities', 'attributes': {'capabilityType': 'APP_GROUPS'},
                'relationships': {'bundleId': {'data': {'type': 'bundleIds', 'id': bundle['id']}}},
            }})
        print(f'{identifier}: registered, App Groups capability enabled.')
    print('Assign group.com.tuttylab.fitjoy to both identifiers in Apple Developer.')


if __name__ == '__main__':
    setup()
